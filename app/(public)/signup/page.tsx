import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { registerUser } from "@/lib/auth/user-service";
import { registerSchema } from "@/lib/validation/auth";

export default function SignUpPage() {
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
        { defaultValue: "fr", name: "preferredLanguage", label: "Langue preferee" }
      ]}
      submitLabel="Creer mon compte"
      title="Creer mon compte"
    />
  );
}
