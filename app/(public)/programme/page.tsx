// Existing dependencies reused: Next.js redirect helper; programme content now lives on /cercle.
import { redirect } from "next/navigation";

export default function ProgrammeRedirectPage() {
  redirect("/cercle");
}
