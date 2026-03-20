import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { registerUser } from "@/lib/auth/user-service";
import { resolveReferralCode } from "@/lib/referrals/referral-profile-service";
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

    const payload = registerSchema.parse(Object.fromEntries(formData.entries()));
    const result = await registerUser(payload);

    redirect(
      `/verification?email=${encodeURIComponent(result.email)}&token=${encodeURIComponent(result.verificationUrl)}`
    );
  }

  return (
    <AuthForm
      action={signUpAction}
      bottomLink={
        <p className="muted">
          Deja membre ? <Link href="/connexion">Se connecter</Link>
        </p>
      }
      description="Rejoignez gratuitement Le Cercle des 1000 et accedez a vos premiers contenus, offres et evenements."
      fields={[
        { name: "firstName", label: "Prenom" },
        { name: "lastName", label: "Nom" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Mot de passe", type: "password" },
        { name: "country", label: "Pays" },
        { name: "profession", label: "Profession" },
        { name: "aiLevel", label: "Niveau en IA" },
        { name: "primaryGoal", label: "Objectif principal" },
        { defaultValue: "fr", name: "preferredLanguage", label: "Langue preferee" },
        {
          defaultValue: resolvedReferral?.referralCode ?? referralParam ?? "",
          name: "referralCode",
          label: "Code de parrainage (optionnel)"
        }
      ]}
      notice={
        resolvedReferral ? (
          <p className="muted">
            Vous etes invite(e) par {resolvedReferral.referrerDisplayName}. Le parrainage sera
            qualifie au premier achat eligible confirme.
          </p>
        ) : undefined
      }
      submitLabel="Creer mon compte"
      title="Creer mon compte"
    />
  );
}
