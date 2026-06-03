import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { registerUser } from "@/lib/auth/user-service";
import { resolveReferralCode } from "@/lib/referrals/referral-profile-service";
import { getRequestOrigin } from "@/lib/request-origin";
import { registerSchema } from "@/lib/validation/auth";

type SignUpPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = (await searchParams) ?? {};
  const referralParam = typeof params.ref === "string" ? params.ref : undefined;
  const resolvedReferral = referralParam ? await resolveReferralCode(referralParam) : null;

  async function signUpAction(formData: FormData) {
    "use server";

    const entries = Object.fromEntries(formData.entries());
    const payload = registerSchema.parse({
      ...entries,
      preferredLanguage: "fr",
      referralCode: resolvedReferral?.referralCode ?? referralParam ?? ""
    });
    const result = await registerUser(payload, {
      baseUrl: (await getRequestOrigin()) ?? undefined
    });

    redirect(
      `/verification?email=${encodeURIComponent(result.email)}&token=${encodeURIComponent(result.verificationUrl)}`
    );
  }

  return (
    <AuthForm
      action={signUpAction}
      bottomLink={
        <p className="muted">
          Déjà membre ? <Link href="/connexion">Se connecter</Link>
        </p>
      }
      description="Créez votre compte pour suivre votre candidature, accéder à la newsletter et rejoindre les contenus ouverts."
      fields={[
        { name: "firstName", label: "Prénom" },
        { name: "lastName", label: "Nom" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Mot de passe", type: "password" },
        { name: "country", label: "Pays" },
        { name: "profession", label: "Profession" },
        {
          defaultValue: "Débutant",
          label: "Niveau en IA",
          name: "aiLevel",
          options: [
            { label: "Je découvre l'IA", value: "Je découvre l'IA" },
            { label: "Débutant", value: "Débutant" },
            { label: "Intermédiaire", value: "Intermédiaire" },
            { label: "Avancé", value: "Avancé" },
            { label: "Expert / professionnel", value: "Expert / professionnel" }
          ],
          type: "select"
        },
        {
          defaultValue: "Comprendre l'IA et ses usages",
          label: "Objectif principal",
          name: "primaryGoal",
          options: [
            { label: "Comprendre l'IA et ses usages", value: "Comprendre l'IA et ses usages" },
            { label: "Gagner en productivité", value: "Gagner en productivité" },
            { label: "Automatiser mes tâches", value: "Automatiser mes tâches" },
            { label: "Développer un projet IA", value: "Développer un projet IA" },
            { label: "Créer ou monétiser une offre", value: "Créer ou monétiser une offre" },
            { label: "Me former pour évoluer professionnellement", value: "Me former pour évoluer professionnellement" }
          ],
          type: "select"
        }
      ]}
      notice={
        resolvedReferral ? (
          <p className="muted">
          Vous êtes invité(e) par {resolvedReferral.referrerDisplayName}. Le parrainage sera
            associé à votre inscription.
          </p>
        ) : undefined
      }
      submitLabel="Créer mon compte"
      title="Créer mon compte"
    />
  );
}
