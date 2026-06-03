import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button-styles";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/server-auth";
import { listCertificatesForUser } from "@/lib/learning/certificate-service";

export default async function CertificatesPage() {
  const session = await requireSession("member_free");
  const items = await listCertificatesForUser(session.user!.id);

  return (
    <>
      <Card variant="glass">
        <Badge variant="premium">Certifications</Badge>
        <h1>Vos validations disponibles</h1>
        <p className="muted">Chaque certificat est issu de vos complétions persistées.</p>
      </Card>
      <div className="feed-list">
        {items.length ? (
          items.map((certificate) => (
            <Card key={certificate.id}>
              <strong>{certificate.certificateNumber}</strong>
              <p className="muted">Vérification : {certificate.verificationCode}</p>
              <p className="muted">Parcours: {certificate.course.title}</p>
              <a className={buttonClasses({ variant: "outline" })} href={certificate.pdfAssetUrl}>
                Télécharger
              </a>
            </Card>
          ))
        ) : (
          <Card>
            <p className="muted">Aucun certificat disponible pour le moment.</p>
          </Card>
        )}
      </div>
    </>
  );
}
