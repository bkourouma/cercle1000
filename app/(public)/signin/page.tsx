import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import { AuthForm } from "@/components/auth/auth-form";

type SignInPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = (await searchParams) ?? {};
  const message =
    typeof params.message === "string"
      ? params.message
      : typeof params.error === "string"
        ? params.error
        : typeof params.verified === "string"
          ? "Votre compte est verifie. Vous pouvez maintenant vous connecter."
          : undefined;

  async function signInAction(formData: FormData) {
    "use server";

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      await signIn("credentials", {
        email,
        password,
        redirectTo: "/dashboard"
      });
    } catch (error) {
      if (error instanceof AuthError) {
        redirect("/connexion?error=Identifiants invalides ou compte non verifie");
      }

      throw error;
    }
  }

  return (
    <AuthForm
      action={signInAction}
      bottomLink={
        <p className="muted">
          <Link href="/mot-de-passe-oublie">Mot de passe oublie</Link> ·{" "}
          <Link href="/inscription">Creer un compte</Link>
        </p>
      }
      description="Connectez-vous pour retrouver vos cours, vos ressources, vos evenements et vos offres."
      fields={[
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Mot de passe", type: "password" }
      ]}
      notice={message ? <p>{message}</p> : undefined}
      submitLabel="Se connecter"
      title="Connexion membre"
    />
  );
}
