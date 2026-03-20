import { revalidatePath } from "next/cache";

import { listAdminUsers, updateUserAccess } from "@/lib/admin/user-admin-service";
import { requireSession } from "@/lib/auth/server-auth";
import { adminAccessSchema } from "@/lib/validation/commerce";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function AdminUsersPage() {
  const session = await requireSession("admin");
  const users = await listAdminUsers();

  async function updateUserAction(formData: FormData) {
    "use server";

    const actor = await requireSession("admin");
    const userId = String(formData.get("userId") ?? "");
    const payload = adminAccessSchema.parse({
      primaryRole: formData.get("primaryRole"),
      status: formData.get("status")
    });

    await updateUserAccess(userId, payload, actor.user!.id);
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    revalidatePath("/admin/analytics");
  }

  return (
    <div className="content-stack">
      <Card variant="glass">
        <Badge variant="warning">Utilisateurs</Badge>
        <h1>Gestion des utilisateurs</h1>
        <p className="muted">Admin connecte: {session.user?.email}</p>
      </Card>

      {users.map((user) => (
        <Card key={user.id}>
          <div className="section-stack">
            <div>
              <strong>{user.name}</strong>
              <p className="muted">
                {user.email} · {user.country || "Pays non renseigne"} · {user.activeEntitlements} entitlement(s) actifs
              </p>
            </div>

            <form action={updateUserAction} className="form-stack">
              <input name="userId" type="hidden" value={user.id} />
              <Input
                label="Role"
                name="primaryRole"
                options={[
                  { label: "Membre gratuit", value: "member_free" },
                  { label: "Membre premium", value: "member_premium" },
                  { label: "Admin", value: "admin" },
                  { label: "Ambassador", value: "ambassador" }
                ]}
                type="select"
                defaultValue={user.primaryRole}
              />
              <Input
                label="Statut"
                name="status"
                options={[
                  { label: "Pending verification", value: "pending_verification" },
                  { label: "Active", value: "active" },
                  { label: "Suspended", value: "suspended" }
                ]}
                type="select"
                defaultValue={user.status}
              />
              <Button type="submit">Mettre a jour</Button>
            </form>
          </div>
        </Card>
      ))}
    </div>
  );
}
