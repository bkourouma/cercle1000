// Existing dependencies reused: Next.js redirect helper; FAQ content now lives on /cercle.
import { redirect } from "next/navigation";

export default function FaqRedirectPage() {
  redirect("/cercle");
}
