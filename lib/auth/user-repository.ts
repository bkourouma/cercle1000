import { Prisma } from "@prisma/client";

import { db } from "@/lib/db";

const profileSelection = {
  id: true,
  firstName: true,
  lastName: true,
  country: true,
  phone: true,
  profession: true,
  aiLevel: true,
  primaryGoal: true,
  preferredLanguage: true,
  avatarAssetUrl: true
} satisfies Prisma.ProfileSelect;

const userSelection = {
  id: true,
  email: true,
  status: true,
  primaryRole: true,
  memberCohort: true,
  memberNumber: true,
  memberStatus: true,
  emailVerifiedAt: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  profile: {
    select: profileSelection
  }
} satisfies Prisma.UserSelect;

export type PersistedUser = Prisma.UserGetPayload<{
  select: typeof userSelection;
}>;

export const userRepository = {
  async findByEmail(email: string) {
    return db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { profile: true }
    });
  },
  async findById(userId: string) {
    return db.user.findUnique({
      where: { id: userId },
      select: userSelection
    });
  },
  async createUserWithProfile(input: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    country: string;
    profession: string;
    aiLevel: string;
    primaryGoal: string;
    preferredLanguage: string;
  }) {
    return db.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        profile: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            country: input.country,
            profession: input.profession,
            aiLevel: input.aiLevel,
            primaryGoal: input.primaryGoal,
            preferredLanguage: input.preferredLanguage
          }
        }
      },
      select: userSelection
    });
  },
  async markEmailVerified(userId: string, verifiedAt: Date) {
    return db.user.update({
      where: { id: userId },
      data: {
        status: "active",
        emailVerifiedAt: verifiedAt
      },
      select: userSelection
    });
  },
  async updatePasswordHash(userId: string, passwordHash: string) {
    return db.user.update({
      where: { id: userId },
      data: { passwordHash },
      select: userSelection
    });
  },
  async updateLastLogin(userId: string, lastLoginAt: Date) {
    return db.user.update({
      where: { id: userId },
      data: { lastLoginAt },
      select: userSelection
    });
  },
  async getProfile(userId: string) {
    return db.profile.findUnique({
      where: { userId }
    });
  },
  async updateProfile(
    userId: string,
    input: Partial<{
      firstName: string;
      lastName: string;
      country: string;
      phone: string | null;
      profession: string;
      aiLevel: string;
      primaryGoal: string;
      preferredLanguage: string;
      avatarAssetUrl: string | null;
    }>
  ) {
    return db.profile.update({
      where: { userId },
      data: input
    });
  },
  async getDashboardState(userId: string) {
    const [user, activeCourses, lessonProgress, notifications] = await Promise.all([
      db.user.findUnique({
        where: { id: userId },
        select: userSelection
      }),
      db.lessonProgress.findMany({
        where: { userId },
        take: 3,
        orderBy: [{ lastViewedAt: "desc" }],
        include: {
          lesson: {
            include: {
              module: {
                include: {
                  course: true
                }
              }
            }
          }
        }
      }),
      db.lessonProgress.aggregate({
        where: { userId },
        _avg: { progressPercent: true },
        _count: { lessonId: true }
      }),
      db.notification.findMany({
        where: { userId },
        orderBy: [{ createdAt: "desc" }],
        take: 5
      })
    ]);

    return {
      user,
      activeCourses: activeCourses.map((item) => ({
        id: item.lesson.module.course.id,
        title: item.lesson.module.course.title,
        lessonTitle: item.lesson.title,
        progressPercent: item.progressPercent
      })),
      progressPercent: Math.round(lessonProgress._avg.progressPercent ?? 0),
      completedLessons: lessonProgress._count.lessonId,
      notifications
    };
  }
};
