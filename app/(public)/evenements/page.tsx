// Existing dependencies reused: Next.js redirect helper; public events are presented on /masterclasses.
import { redirect } from "next/navigation";

export default function EvenementsRedirectPage() {
  redirect("/masterclasses");
}
