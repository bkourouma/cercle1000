"use client";

import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

function DeleteRuleButton() {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} size="sm" type="submit" variant="danger">
      {pending ? "Suppression..." : "Supprimer"}
    </Button>
  );
}

export function DeleteReferralRuleForm(props: {
  action: (formData: FormData) => Promise<void>;
  ruleId: string;
  ruleName: string;
}) {
  return (
    <form
      action={props.action}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Supprimer la règle "${props.ruleName}" ? Les anciens parrainages conserveront leur historique.`
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input name="ruleId" type="hidden" value={props.ruleId} />
      <DeleteRuleButton />
    </form>
  );
}
