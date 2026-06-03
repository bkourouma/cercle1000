import type { PrimaryRole, UserStatus } from "@prisma/client";

import { db } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import { queueNotification } from "@/lib/notifications/service";

type UpdateUserAccessInput = {
  addEntitlement?: {
    endsAt?: string;
    resourceId: string;
    resourceScope: string;
  };
  primaryRole?: string;
  status?: string;
};

export async function listAdminUsers(search?: string) {
  const users = await db.user.findMany({
    where: search
      ? {
          OR: [
            { email: { contains: search, mode: "insensitive" } },
            { profile: { firstName: { contains: search, mode: "insensitive" } } },
            { profile: { lastName: { contains: search, mode: "insensitive" } } }
          ]
        }
      : undefined,
    include: {
      entitlements: {
        where: { status: "active" }
      },
      profile: true
    },
    orderBy: [{ createdAt: "desc" }]
  });

  return users.map((user) => ({
    email: user.email,
    id: user.id,
    name: user.profile ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : user.email,
    primaryRole: user.primaryRole,
    status: user.status,
    activeEntitlements: user.entitlements.length,
    country: user.profile?.country ?? ""
  }));
}

export async function updateUserAccess(userId: string, input: UpdateUserAccessInput, actorUserId: string) {
  const existingUser = await db.user.findUnique({
    where: { id: userId }
  });

  if (!existingUser) {
    throw new NotFoundError("Utilisateur introuvable.");
  }

  const primaryRole =
    input.primaryRole && input.primaryRole !== "visitor"
      ? (input.primaryRole as PrimaryRole)
      : existingUser.primaryRole;
  const status = input.status ? (input.status as UserStatus) : existingUser.status;

  const updatedUser = await db.user.update({
    where: { id: userId },
    data: {
      primaryRole,
      status
    },
    include: { profile: true }
  });

  if (input.addEntitlement) {
    await db.entitlement.create({
      data: {
        userId,
        sourceType: "admin_override",
        sourceReferenceId: actorUserId,
        resourceScope: input.addEntitlement.resourceScope,
        resourceId: input.addEntitlement.resourceId,
        status: "active",
        startsAt: new Date(),
        endsAt: input.addEntitlement.endsAt ? new Date(input.addEntitlement.endsAt) : null
      }
    });
  }

  await queueNotification({
    userId: actorUserId,
    channel: "in_app",
    type: "admin_user_access_updated",
    payloadSummary: `Accès mis à jour pour ${updatedUser.email}`
  });

  return {
    email: updatedUser.email,
    id: updatedUser.id,
    primaryRole: updatedUser.primaryRole,
    status: updatedUser.status
  };
}
