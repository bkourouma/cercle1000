import type { ReactNode } from "react";

import { Testimonials } from "@/components/shared/testimonials";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    options?: Array<{ label: string; value: string }>;
    placeholder?: string;
    type?: "email" | "password" | "select" | "text";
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
            <h1 className="display-title" style={{ fontSize: "clamp(2rem, 3.6vw, 3.1rem)", lineHeight: 1.12 }}>
              Une bourse gratuite pour apprendre l&apos;IA avec sérieux.
            </h1>
            <p className="lead">
          Formations, ressources, communauté panafricaine et progression personnelle pour les
          membres sélectionnés du Cercle.
            </p>
          </div>

          <div className="quote-card">
            <p>
            &quot;Le design donne immédiatement le sentiment d&apos;entrer dans un programme haut
            de gamme, structuré et sérieux, sans barrière économique.&quot;
            </p>
            <p className="muted">Membre du Cercle, cohorte pilote</p>
          </div>

          <Testimonials />
        </div>

        <Card className="auth-card" variant="glass">
          <div className="section-stack" style={{ gap: "1rem" }}>
            <div>
        <span className="eyebrow">Accès sécurisé</span>
              <h2>{title}</h2>
              <p className="muted">{description}</p>
            </div>

            {notice ? <div className="quote-card">{notice}</div> : null}

            <form action={action} className="form-stack">
              {fields.map((field) =>
                field.type === "select" && field.options ? (
                  <Input
                    key={field.name}
                    defaultValue={field.defaultValue}
                    label={field.label}
                    name={field.name}
                    options={field.options}
                    type="select"
                  />
                ) : (
                  (() => {
                    const type = field.type === "select" ? "text" : (field.type ?? "text");

                    return (
                      <Input
                        key={field.name}
                        defaultValue={field.defaultValue}
                        label={field.label}
                        name={field.name}
                        placeholder={field.placeholder}
                        type={type}
                      />
                    );
                  })()
                )
              )}

              <Button type="submit">{submitLabel}</Button>
            </form>
            {bottomLink}
          </div>
        </Card>
      </div>
    </SectionWrapper>
  );
}
