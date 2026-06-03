// Existing dependencies reused: Next.js route handlers and Prisma newsletter service.
import { redirect } from "next/navigation";

import { confirmNewsletterSubscription } from "@/lib/newsletter/service";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  if (!token) {
    redirect("/?newsletter=token-manquant");
  }

  try {
    await confirmNewsletterSubscription(token);
    redirect("/?newsletter=confirmee");
  } catch {
    redirect("/?newsletter=invalide");
  }
}
