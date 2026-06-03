// Existing dependencies reused: Next.js redirect helper; public paid events are presented on /masterclasses.
import { redirect } from "next/navigation";

export default function EventsRedirectPage() {
  redirect("/masterclasses");
}
