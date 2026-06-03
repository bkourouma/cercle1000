import { requireSession } from "@/lib/auth/server-auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

async function listMembers() {
  return db.user.findMany({
    include: { profile: true },
    orderBy: [{ memberNumber: "asc" }, { createdAt: "desc" }],
    where: {
      OR: [
        { memberStatus: "approved" },
        { primaryRole: { in: ["member_free", "member_premium", "admin"] } }
      ]
    }
  });
}

function getMemberStatusLabel(status?: string | null) {
  switch (status) {
    case "approved":
      return "Approuvé";
    case "pending":
      return "En attente";
    case "rejected":
      return "Refusé";
    default:
      return status ?? "-";
  }
}

function getPrimaryRoleLabel(role?: string | null) {
  switch (role) {
    case "member_free":
      return "Membre";
    case "member_premium":
      return "Membre premium";
    case "admin":
      return "Administrateur";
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

export default async function AdminMembersPage() {
  await requireSession("admin");
  const members = await listMembers();

  return (
    <div className="content-stack">
      <Card variant="highlighted">
        <div className="card-row">
          <div>
            <Badge dot variant="premium">
              Membres actifs
            </Badge>
            <h1>Gestion des membres</h1>
            <p className="muted">
              Suivez les membres approuvés, leur pays et leur numéro de promotion.
            </p>
          </div>
          <Button href="/api/admin/membres/export" variant="outline">
            Exporter en CSV
          </Button>
        </div>
      </Card>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Membre</th>
              <th>Pays</th>
              <th>Promotion</th>
              <th>Statut</th>
              <th>Rôle</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>{member.memberNumber ? `#${member.memberNumber}` : "À attribuer"}</td>
                <td>
                  <strong>
                    {member.profile
                      ? `${member.profile.firstName} ${member.profile.lastName}`
                      : member.email}
                  </strong>
                  <p className="muted">{member.email}</p>
                </td>
                <td>{member.profile?.country ?? "-"}</td>
                <td>{member.memberCohort ?? "Promotion 2026"}</td>
                <td>{getMemberStatusLabel(member.memberStatus)}</td>
                <td>{getPrimaryRoleLabel(member.primaryRole)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
