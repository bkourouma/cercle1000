import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { createPasswordResetRequest } from "@/lib/auth/user-service";
import { getRequestOrigin } from "@/lib/request-origin";
import { passwordResetRequestSchema } from "@/lib/validation/auth";

type ForgotPasswordPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const params = (await searchParams) ?? {};
  const message = typeof params.sent === "string" ? "Lien de réinitialisation généré." : undefined;

  async function forgotPasswordAction(formData: FormData) {
    "use server";

    const payload = passwordResetRequestSchema.parse(Object.fromEntries(formData.entries()));
    await createPasswordResetRequest(payload, {
      baseUrl: (await getRequestOrigin()) ?? undefined
    });
    redirect("/mot-de-passe-oublie?sent=1");
  }

  return (
    <AuthForm
      action={forgotPasswordAction}
      bottomLink={
        <p className="muted">
          Retour à la <Link href="/connexion">connexion</Link>
        </p>
      }
      description="Nous vous envoyons un lien de réinitialisation pour récupérer l'accès à votre espace membre."
      fields={[{ name: "email", label: "Email", type: "email" }]}
      notice={message ? <p>{message}</p> : undefined}
      submitLabel="Envoyer le lien"
      title="Mot de passe oublié"
    />
  );
}
