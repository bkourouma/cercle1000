// Existing dependencies reused: Next.js redirect helper; payment content now lives only on /masterclasses.
import { redirect } from "next/navigation";

export default function PricingRedirectPage() {
  redirect("/masterclasses");
}
