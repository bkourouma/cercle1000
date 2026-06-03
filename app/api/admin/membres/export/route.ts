import { requireSession } from "@/lib/auth/server-auth";
import { db } from "@/lib/db";

function csvEscape(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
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
      return status ?? "";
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
      return role ?? "";
  }
}

export async function GET() {
  await requireSession("admin");

  const members = await db.user.findMany({
    include: { profile: true },
    orderBy: [{ memberNumber: "asc" }, { createdAt: "desc" }],
    where: {
      OR: [
        { memberStatus: "approved" },
        { primaryRole: { in: ["member_free", "member_premium", "admin"] } }
      ]
    }
  });

  const rows = [
    ["numéro", "email", "nom", "pays", "promotion", "statut", "rôle"],
    ...members.map((member) => [
      member.memberNumber ?? "",
      member.email,
      member.profile ? `${member.profile.firstName} ${member.profile.lastName}` : "",
      member.profile?.country ?? "",
      member.memberCohort ?? "",
      getMemberStatusLabel(member.memberStatus),
      getPrimaryRoleLabel(member.primaryRole)
    ])
  ];

  const body = rows.map((row) => row.map(csvEscape).join(",")).join("\n");

  return new Response(body, {
    headers: {
      "Content-Disposition": 'attachment; filename="membres-cercle1000.csv"',
      "Content-Type": "text/csv; charset=utf-8"
    }
  });
}
