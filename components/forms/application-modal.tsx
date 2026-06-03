// Existing dependencies reused: React client components, shared Button/Input/Toast UI and application API route.
"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import type { ButtonSize, ButtonVariant } from "@/components/ui/button-styles";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";

const countries = [
  "Benin",
  "Burkina Faso",
  "Cameroun",
  "Cote d'Ivoire",
  "Gabon",
  "Guinee",
  "Mali",
  "Maroc",
  "Niger",
  "Nigeria",
  "RDC",
  "Senegal",
  "Togo",
  "Tunisie"
];

type ApplicationModalProps = {
  triggerClassName?: string;
  triggerLabel?: string;
  triggerSize?: ButtonSize;
  triggerVariant?: ButtonVariant;
};

const stepLabels = [
  {
    eyebrow: "Votre profil",
    summary: "Quelques informations utiles pour comprendre votre contexte et votre point de depart."
  },
  {
    eyebrow: "Votre ambition",
    summary: "Nous voulons lire votre motivation, votre usage prévu et l'impact que vous souhaitez créer."
  },
  {
    eyebrow: "Confirmation",
    summary: "Un dernier regard avant l'envoi. Le Cercle sélectionne des profils engageants, pas des clients."
  }
];

export function ApplicationModal({
  triggerClassName,
  triggerLabel = "Soumettre ma candidature",
  triggerSize = "lg",
  triggerVariant = "primary"
}: ApplicationModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState<{ message: string; title: string; variant: "success" | "error" } | null>(
    null
  );
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  function resetAndClose() {
    setIsOpen(false);
    window.setTimeout(() => {
      setStep(1);
      setSubmitted(false);
      setToast(null);
    }, 220);
  }

  function submitApplication(formData: FormData) {
    setToast(null);
    startTransition(async () => {
      const response = await fetch("/api/applications", {
        body: JSON.stringify(Object.fromEntries(formData.entries())),
        headers: { "Content-Type": "application/json" },
        method: "POST"
      });

      if (!response.ok) {
        setToast({
          message:
      "Merci de vérifier les champs. Les réponses de motivation doivent être suffisamment détaillées pour montrer votre élan et votre projet.",
    title: "Candidature à compléter",
          variant: "error"
        });
        return;
      }

      setSubmitted(true);
      setToast({
    message: "Votre dossier entre en étude. L'équipe reviendra vers vous avec la prochaine étape.",
    title: "Candidature reçue",
        variant: "success"
      });
    });
  }

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        resetAndClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const modalContent =
    isOpen && typeof document !== "undefined" ? (
      <>
        <div aria-modal="true" className="modal-backdrop" role="dialog">
          <div className="application-modal">
            <div className="modal-header">
              <div>
                <span className="eyebrow">Admission au Cercle</span>
                <h2>Soumettre ma candidature</h2>
                <p className="muted">
            Le Cercle des 1000 se présente comme une opportunité sélective par Envol IA.
                  Aucune information financiere n'est demandee.
                </p>
              </div>
              <button aria-label="Fermer" className="modal-close" onClick={resetAndClose} type="button">
                <X size={18} />
              </button>
            </div>

            {submitted ? (
              <div className="application-success">
                <CheckCircle2 size={44} />
                <h3>Votre candidature est en cours d'etude.</h3>
                <p className="muted">
              Merci pour votre confiance. L'équipe du Cercle revient vers vous avec la
              prochaine étape et, si votre profil est retenu, les modalités d'accès à la
                  cohorte.
                </p>
                <Button onClick={resetAndClose} type="button" variant="primary">
                  Fermer
                </Button>
              </div>
            ) : (
              <form action={submitApplication} className="application-form">
                <div className="modal-layout">
                  <div className="section-stack" style={{ gap: "1rem" }}>
        <div className="step-indicator" aria-label={`Étape ${step} sur 3`}>
                      {[1, 2, 3].map((item) => (
                        <span key={item} className={item <= step ? "is-active" : ""} />
                      ))}
                    </div>

                    <div className="quote-card">
                      <span className="eyebrow">{stepLabels[step - 1]?.eyebrow}</span>
                      <p className="muted">{stepLabels[step - 1]?.summary}</p>
                    </div>

                    <div className={step === 1 ? "application-step is-visible" : "application-step"}>
                      <Input hint="Le prénom aide à personnaliser les échanges." label="Prénom" name="firstName" placeholder="Awa" />
                      <Input label="Nom" name="lastName" placeholder="Konate" />
                      <Input label="Email" name="email" placeholder="vous@email.com" type="email" />
                      <Input
                        label="Pays africain"
                        name="country"
                        options={[
            { label: "Sélectionner un pays", value: "" },
                          ...countries.map((country) => ({ label: country, value: country }))
                        ]}
                        type="select"
                      />
                      <Input label="Ville" name="city" placeholder="Abidjan, Dakar, Kinshasa..." />
                      <Input
                        label="Profession ou activité"
                        name="profession"
                        placeholder="Étudiant, entrepreneure, enseignant..."
                      />
                      <Input
                        label="Niveau d'etudes"
                        name="educationLevel"
                        placeholder="Bac, licence, autodidacte..."
                      />
                    </div>

                    <div className={step === 2 ? "application-step is-visible" : "application-step"}>
                      <Input
                        hint="Soyez precis sur ce qui vous pousse a apprendre maintenant."
                        label="Pourquoi voulez-vous apprendre l'IA ?"
                        name="motivation"
                        placeholder="Expliquez votre elan, votre contexte et ce que cette progression peut changer pour vous."
                        rows={5}
                        type="textarea"
                      />
                      <Input
                        hint="Decrivez les projets, usages ou problemes a traiter."
                        label="Comment comptez-vous utiliser ces apprentissages ?"
                        name="usagePlan"
            placeholder="Montrez les usages concrets que vous avez en tête."
                        rows={5}
                        type="textarea"
                      />
                      <Input
                        hint="Parlez de la valeur que vous voulez diffuser autour de vous."
            label="Quel impact visez-vous dans votre communauté ?"
                        name="communityImpact"
            placeholder="Expliquez l'impact utile que vous souhaitez créer."
                        rows={5}
                        type="textarea"
                      />
                    </div>

                    <div className={step === 3 ? "application-step is-visible" : "application-step"}>
                      <div className="quote-card">
                        <strong>Avant l'envoi</strong>
                        <p className="muted">
                          Le Cercle des 1000 valorise la progression, la discipline et l'ambition
                          utile. L'origine sociale, le revenu ou le prestige du parcours ne sont
            pas des critères d'exclusion.
                        </p>
                      </div>
                      <div className="info-panel">
                        <strong>Ce que vous confirmez</strong>
                        <p className="muted">
          Vous candidatez à une opportunité sélective et vous êtes prêt à suivre un
                          cadre exigeant avec régularité et sérieux.
                        </p>
                      </div>
                    </div>
                  </div>

                  <aside className="application-sidebar">
                    <div className="info-panel">
                      <span className="eyebrow">Repère</span>
                      <h3>Ce qui compte vraiment</h3>
                      <ul className="bullet-list">
                        <li>Votre motivation et la clarté de votre projet</li>
                        <li>Votre capacité à progresser dans le temps</li>
                        <li>Votre envie d'appliquer l'IA utilement</li>
                      </ul>
                    </div>
                    <div className="info-panel">
                      <span className="eyebrow">Promesse</span>
                      <p className="muted">
          Le Cercle ne se présente pas comme un abonnement à acheter. Il s'agit d'un
          accès sélectif, lié à une cohorte et à une progression mieux cadrée.
                      </p>
                    </div>
                  </aside>
                </div>

                <div className="modal-actions">
                  {step > 1 ? (
                    <Button onClick={() => setStep((current) => current - 1)} type="button" variant="secondary">
                      <ArrowLeft size={16} /> Retour
                    </Button>
                  ) : (
                    <Button onClick={resetAndClose} type="button" variant="ghost">
                      Annuler
                    </Button>
                  )}
                  {step < 3 ? (
                    <Button onClick={() => setStep((current) => current + 1)} type="button" variant="primary">
                      Continuer <ArrowRight size={16} />
                    </Button>
                  ) : (
                    <Button disabled={isPending} type="submit" variant="accent">
                      {isPending ? "Envoi..." : "Envoyer ma candidature"}
                    </Button>
                  )}
                </div>
              </form>
            )}
          </div>
          {toast ? <Toast key={toast.title} message={toast.message} title={toast.title} variant={toast.variant} /> : null}
        </div>
      </>
    ) : null;

  return (
    <>
      <Button
        className={triggerClassName}
        onClick={() => setIsOpen(true)}
        size={triggerSize}
        type="button"
        variant={triggerVariant}
      >
        {triggerLabel}
      </Button>
      {modalContent ? createPortal(modalContent, document.body) : null}
    </>
  );
}
