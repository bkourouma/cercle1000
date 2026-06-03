"use client";

import { useState } from "react";

export function CopyValueButton({ label = "Copier", value }: { label?: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button className="admin-referral-copy-button" onClick={handleCopy} type="button">
      {copied ? "Copié" : label}
    </button>
  );
}
