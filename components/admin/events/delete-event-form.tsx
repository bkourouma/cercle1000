"use client";

import { Button } from "@/components/ui/button";

export function DeleteEventForm(props: {
  action: (formData: FormData) => Promise<void>;
  eventId: string;
  eventTitle: string;
}) {
  return (
    <form
      action={props.action}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Supprimer "${props.eventTitle}" ? Les inscriptions, l'agenda et le roster lies seront aussi supprimes.`
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input name="eventId" type="hidden" value={props.eventId} />
      <Button type="submit" variant="danger">
        Supprimer
      </Button>
    </form>
  );
}
