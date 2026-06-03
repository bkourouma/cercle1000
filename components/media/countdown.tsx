// Existing dependencies reused: React client components only, no date library added.
"use client";

import { useEffect, useState } from "react";

function getRemaining(target: string) {
  const diff = new Date(target).getTime() - Date.now();
  const safe = Math.max(0, diff);
  const days = Math.floor(safe / 86_400_000);
  const hours = Math.floor((safe % 86_400_000) / 3_600_000);
  const minutes = Math.floor((safe % 3_600_000) / 60_000);

  return { days, hours, minutes };
}

export function Countdown({ target }: { target: string }) {
  const [remaining, setRemaining] = useState(() => getRemaining(target));

  useEffect(() => {
    const interval = window.setInterval(() => setRemaining(getRemaining(target)), 30_000);
    return () => window.clearInterval(interval);
  }, [target]);

  return (
    <div className="mission-statline" aria-label="Compte a rebours">
      <span>
        <strong>{remaining.days}</strong> jours
      </span>
      <span>
        <strong>{remaining.hours}</strong> heures
      </span>
      <span>
        <strong>{remaining.minutes}</strong> min
      </span>
    </div>
  );
}
