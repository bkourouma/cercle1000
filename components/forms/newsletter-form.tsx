// Existing dependencies reused: React client components, shared Button/Input/Toast UI and API route handlers.
"use client";

import { useState, useTransition } from "react";

import { CheckboxField } from "@/components/ui/checkbox-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type NewsletterFormProps = {
  compact?: boolean;
  className?: string;
  consentLabel?: string;
  hideHelperText?: boolean;
  hideNote?: boolean;
  showName?: boolean;
  submitLabel?: string;
};

export function NewsletterForm({
  className,
  compact = false,
  consentLabel = "J'accepte de recevoir la newsletter Envol IA, les analyses éditoriales et les alertes de candidature.",
  hideHelperText = false,
  hideNote = false,
  showName,
  submitLabel = "Recevoir la newsletter"
}: NewsletterFormProps) {
  const [toast, setToast] = useState<{ message: string; title: string; variant: "success" | "error" } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();
  const shouldShowName = showName ?? !compact;

  function onSubmit(formData: FormData) {
    setToast(null);
    const hasConsent = formData.get("consent") === "on";

    if (!hasConsent) {
      setToast({
        message: "Cochez la case de consentement pour confirmer que vous acceptez de recevoir la newsletter.",
        title: "Consentement requis",
        variant: "error"
      });
      return;
    }

    startTransition(async () => {
      try {
        const nameValue = formData.get("name");
        const name = typeof nameValue === "string" ? nameValue.trim() : "";

        const response = await fetch("/api/newsletter/subscribe", {
          body: JSON.stringify({
            consent: hasConsent,
            email: formData.get("email"),
            ...(name ? { name } : {})
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST"
        });
        const payload = (await response.json().catch(() => null)) as
          | {
              error?: string;
              message?: string;
              subscription?: {
                requiresConfirmation?: boolean;
              };
            }
          | null;

        if (!response.ok) {
          setToast({
            message:
              payload?.error ||
        "Merci de vérifier votre e-mail et de confirmer que vous souhaitez recevoir les éditions Envol IA.",
            title: "Inscription non finalisée",
            variant: "error"
          });
          return;
        }

        const requiresConfirmation = payload?.subscription?.requiresConfirmation ?? true;

        setToast({
          message:
            payload?.message ||
            (requiresConfirmation
      ? "Un e-mail de confirmation a été envoyé pour activer votre inscription."
      : "Votre inscription a bien été enregistrée."),
          title: requiresConfirmation ? "Inscription presque confirmée" : "Inscription confirmée",
          variant: "success"
        });
      } catch {
        setToast({
          message:
            "Le service newsletter est momentanément indisponible. Merci de réessayer dans un instant.",
          title: "Inscription non finalisée",
          variant: "error"
        });
      }
    });
  }

  return (
    <form action={onSubmit} className={cn("newsletter-form", compact && "newsletter-form--compact", className)}>
      <div className={cn("newsletter-form__grid", shouldShowName && "newsletter-form__grid--two-up")}>
        {shouldShowName ? (
          <Input
        hint={hideHelperText ? undefined : "Optionnel. Utile pour personnaliser les prochaines éditions."}
            label="Prénom ou nom"
            name="name"
            placeholder="Awa, Idriss, Mariam..."
          />
        ) : null}
        <Input
          hint={
            hideHelperText
              ? undefined
              : "Une adresse suffit pour recevoir les ouvertures, analyses et contenus à ne pas manquer."
          }
          label="Email"
          name="email"
          placeholder="vous@email.com"
          type="email"
        />
      </div>
      <CheckboxField
        hint={hideHelperText ? undefined : "Vous pourrez vous désinscrire à tout moment."}
        label={consentLabel}
        name="consent"
        required
      />
      <Button disabled={isPending} type="submit" variant="accent">
        {isPending ? "Préparation..." : submitLabel}
      </Button>
      {!hideNote ? (
        <p className="newsletter-form__note">
          Une veille premium, claire et utile pour rester au niveau des bons signaux.
        </p>
      ) : null}
      {toast ? <Toast key={toast.title} message={toast.message} title={toast.title} variant={toast.variant} /> : null}
    </form>
  );
}
