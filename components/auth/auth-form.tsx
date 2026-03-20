import type { ReactNode } from "react";

import { Testimonials } from "@/components/shared/testimonials";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";
import { Input } from "@/components/ui/input";
import { SectionWrapper } from "@/components/ui/section-wrapper";

type AuthFormProps = {
  action?: string | ((formData: FormData) => void | Promise<void>);
  bottomLink?: ReactNode;
  description: string;
  fields: Array<{
    defaultValue?: string;
    label: string;
    name: string;
    placeholder?: string;
    type?: "text" | "email" | "password";
  }>;
  notice?: ReactNode;
  submitLabel: string;
  title: string;
};

export function AuthForm({
  action,
  bottomLink,
  description,
  fields,
  notice,
  submitLabel,
  title
}: AuthFormProps) {
  return (
    <SectionWrapper>
      <div className="auth-layout">
        <div className="auth-brand">
          <div className="section-stack" style={{ gap: "1rem" }}>
            <span className="eyebrow">Cercle des 1000</span>
            <h1 className="display-title" style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}>
              Une experience membre coherente du premier clic au dashboard.
            </h1>
            <p className="lead">
              Formations, offres, evenements, communaute et progression personnelle dans une
              interface premium, pensee pour inspirer confiance.
            </p>
          </div>

          <div className="quote-card">
            <p>
              &quot;Le design donne immediatement le sentiment d&apos;entrer dans un programme haut
              de gamme, structure et serieux.&quot;
            </p>
            <p className="muted">Membre premium, cohorte pilote</p>
          </div>

          <Testimonials />
        </div>

        <Card className="auth-card" variant="glass">
          <div className="section-stack" style={{ gap: "1rem" }}>
            <div>
              <span className="eyebrow">Acces securise</span>
              <h2>{title}</h2>
              <p className="muted">{description}</p>
            </div>

            {notice ? <div className="quote-card">{notice}</div> : null}

            <form action={action} className="form-stack">
              {fields.map((field) => (
                <Input
                  key={field.name}
                  defaultValue={field.defaultValue}
                  label={field.label}
                  name={field.name}
                  placeholder={field.placeholder}
                  type={field.type ?? "text"}
                />
              ))}

              <Button type="submit">{submitLabel}</Button>
            </form>

            <Divider label="ou" />

            <Button variant="outline">Continuer avec Google</Button>
            {bottomLink}
          </div>
        </Card>
      </div>
    </SectionWrapper>
  );
}
