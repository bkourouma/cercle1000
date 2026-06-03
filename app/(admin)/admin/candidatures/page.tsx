import { revalidatePath } from "next/cache";

import { listApplications, reviewApplication } from "@/lib/applications/service";
import { requireSession } from "@/lib/auth/server-auth";
import { applicationReviewSchema } from "@/lib/validation/cercle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

const applicationStatuses = [
  {
    badgeVariant: "warning" as const,
    cardLabel: "Candidatures en attente",
    label: "En attente",
    value: "pending"
  },
  {
    badgeVariant: "success" as const,
    cardLabel: "Candidatures approuvées",
    label: "Approuvée",
    value: "approved"
  },
  {
    badgeVariant: "default" as const,
    cardLabel: "Candidatures refusées",
    label: "Refusée",
    value: "rejected"
  }
];

function getStatusMeta(status: string) {
  return (
    applicationStatuses.find((item) => item.value === status) ?? {
      badgeVariant: "default" as const,
      cardLabel: status,
      label: status,
      value: status
    }
  );
}

export default async function AdminApplicationsPage() {
  await requireSession("admin");
  const applications = await listApplications();

  async function reviewAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");
    const applicationId = String(formData.get("applicationId") ?? "");
    const payload = applicationReviewSchema.parse({
      reviewNote: formData.get("reviewNote"),
      status: formData.get("status")
    });

    await reviewApplication(applicationId, payload, session.user!.id);
    revalidatePath("/admin/candidatures");
    revalidatePath("/admin");
    revalidatePath("/admin/membres");
  }

  return (
    <div className="content-stack admin-candidatures-page">
      <Card variant="highlighted">
        <Badge dot variant="warning">
          Bourse Cercle des 1000
        </Badge>
        <h1>Gestion des candidatures</h1>
        <p className="muted">
          Examinez les profils, approuvez les membres sélectionnés et gardez une trace claire des
          décisions prises.
        </p>
      </Card>

      <div className="member-summary-grid">
        {applicationStatuses.map((status) => (
          <Card key={status.value}>
            <span className="muted">{status.cardLabel}</span>
            <strong className="metric-value">
              {applications.filter((item) => item.status === status.value).length}
            </strong>
          </Card>
        ))}
      </div>

      <div className="admin-application-grid">
        {applications.length ? (
          applications.map((application) => {
            const statusMeta = getStatusMeta(application.status);

            return (
              <Card key={application.id} className="admin-application-card" variant="glass">
                <div className="section-stack">
                  <div className="card-row">
                    <div>
                      <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
                      <h2>
                        {application.firstName} {application.lastName}
                      </h2>
                      <p className="muted">
                        {application.email} | {application.city}, {application.country} |{" "}
                        {application.profession}
                      </p>
                    </div>
                    <p className="muted">
                      Candidature reçue le{" "}
                      {application.createdAt.toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                      })}
                    </p>
                  </div>

                  <div className="admin-application-card__details">
                    <div>
                      <strong>Motivation</strong>
                      <p className="muted">{application.motivation}</p>
                    </div>
                    <div>
                      <strong>Impact communautaire</strong>
                      <p className="muted">{application.communityImpact}</p>
                    </div>
                  </div>

                  <form action={reviewAction} className="form-stack">
                    <input name="applicationId" type="hidden" value={application.id} />
                    <Input
                      defaultValue={application.status}
                      label="Décision"
                      name="status"
                      options={applicationStatuses.map((status) => ({
                        label: status.label,
                        value: status.value
                      }))}
                      type="select"
                    />
                    <Input
                      defaultValue={application.reviewNote ?? ""}
                      label="Note interne"
                      name="reviewNote"
                      placeholder="Raison, contexte ou consigne pour l’équipe"
                      type="textarea"
                    />
                    <Button type="submit" variant="accent">
                      Enregistrer la décision
                    </Button>
                  </form>
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="admin-application-card" variant="glass">
            <p className="muted">Aucune candidature à examiner pour le moment.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
