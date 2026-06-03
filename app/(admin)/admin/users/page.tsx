import { revalidatePath } from "next/cache";

import { listAdminUsers, updateUserAccess } from "@/lib/admin/user-admin-service";
import { requireSession } from "@/lib/auth/server-auth";
import { adminAccessSchema } from "@/lib/validation/commerce";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function getRoleLabel(role?: string | null) {
  switch (role) {
    case "member_free":
      return "Membre";
    case "member_premium":
      return "Membre premium";
    case "admin":
      return "Administrateur";
    case "ambassador":
      return "Ambassadeur";
    case "candidate":
      return "Candidat";
    case "subscriber":
      return "Abonné";
    case "visitor":
      return "Visiteur";
    default:
      return role ?? "-";
  }
}

function getStatusLabel(status?: string | null) {
  switch (status) {
    case "pending_verification":
      return "En attente de vérification";
    case "active":
      return "Actif";
    case "suspended":
      return "Suspendu";
    default:
      return status ?? "-";
  }
}

function getStatusBadgeVariant(status?: string | null) {
  switch (status) {
    case "active":
      return "success" as const;
    case "pending_verification":
      return "warning" as const;
    default:
      return "default" as const;
  }
}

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
  }

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <Badge variant="warning">Utilisateurs</Badge>
        <h1>Gestion des utilisateurs</h1>
        <p className="muted">
          Gérez les accès, les rôles et les statuts des comptes depuis un seul espace.
        </p>
        <p className="muted">Administrateur connecté : {session.user?.email}</p>
      </Card>

      <div className="admin-user-grid">
        {users.map((user) => (
          <Card key={user.id} className="admin-user-card" variant="glass">
            <div className="section-stack">
              <div className="card-row">
                <div>
                  <Badge variant={getStatusBadgeVariant(user.status)}>
                    {getStatusLabel(user.status)}
                  </Badge>
                  <h2>{user.name}</h2>
                </div>
              </div>

              <div className="admin-user-card__meta">
                <p className="muted">{user.email}</p>
                <p className="muted">
                  {user.country || "Pays non renseigné"} | {user.activeEntitlements} droit(s)
                  actif(s)
                </p>
              </div>

              <div className="admin-user-card__details">
                <div className="admin-mini-metric">
                  <span className="admin-mini-metric__label">Rôle actuel</span>
                  <strong>{getRoleLabel(user.primaryRole)}</strong>
                </div>
                <div className="admin-mini-metric">
                  <span className="admin-mini-metric__label">Statut du compte</span>
                  <strong>{getStatusLabel(user.status)}</strong>
                </div>
              </div>

              <form action={updateUserAction} className="form-stack">
                <input name="userId" type="hidden" value={user.id} />
                <Input
                  defaultValue={user.primaryRole}
                  label="Rôle"
                  name="primaryRole"
                  options={[
                    { label: "Membre", value: "member_free" },
                    { label: "Membre premium", value: "member_premium" },
                    { label: "Administrateur", value: "admin" },
                    { label: "Ambassadeur", value: "ambassador" }
                  ]}
                  type="select"
                />
                <Input
                  defaultValue={user.status}
                  label="Statut"
                  name="status"
                  options={[
                    { label: "En attente de vérification", value: "pending_verification" },
                    { label: "Actif", value: "active" },
                    { label: "Suspendu", value: "suspended" }
                  ]}
                  type="select"
                />
                <Button type="submit">Mettre à jour</Button>
              </form>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
