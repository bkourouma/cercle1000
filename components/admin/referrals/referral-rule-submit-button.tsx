"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

export function ReferralRuleSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} type="submit">
      {pending ? "Enregistrement..." : "Enregistrer la règle"}
    </Button>
  );
}
