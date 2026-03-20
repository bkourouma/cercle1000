import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionWrapper } from "@/components/ui/section-wrapper";

type VerificationPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function VerificationPage({ searchParams }: VerificationPageProps) {
  const params = (await searchParams) ?? {};
  const email = typeof params.email === "string" ? params.email : "";
  const verificationUrl = typeof params.token === "string" ? params.token : "";

  return (
    <SectionWrapper>
      <Card variant="glass">
        <div className="section-stack">
          <span className="eyebrow">Verification requise</span>
          <h1>Activez votre compte</h1>
          <p className="muted">
            Un lien de verification a ete genere pour {email || "votre adresse email"}.
          </p>
          <p className="muted">
            En local, vous pouvez terminer la verification directement depuis ce lien.
          </p>
          {verificationUrl ? <Button href={verificationUrl}>Verifier mon compte</Button> : null}
          <p className="muted">
            Une fois le compte active, <Link href="/connexion">connectez-vous ici</Link>.
          </p>
        </div>
      </Card>
    </SectionWrapper>
  );
}
