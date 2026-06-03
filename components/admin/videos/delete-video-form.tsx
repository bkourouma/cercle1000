"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

function DeleteVideoButton() {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} size="sm" type="submit" variant="danger">
      {pending ? "Suppression..." : "Supprimer"}
    </Button>
  );
}

export function DeleteVideoForm(props: {
  action: (formData: FormData) => Promise<void>;
  videoId: string;
  videoTitle: string;
}) {
  return (
    <form
      action={props.action}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Supprimer la vidéo "${props.videoTitle}" ? Les ressources liées seront détachées.`
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input name="videoId" type="hidden" value={props.videoId} />
      <DeleteVideoButton />
    </form>
  );
}
