import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type AvatarProps = {
  fallback: string;
  size?: "sm" | "md" | "lg";
  src?: string;
};

export function Avatar({ fallback, size = "md", src }: AvatarProps) {
  const style = src
    ? ({
        backgroundImage: `url(${src})`,
        backgroundPosition: "center",
        backgroundSize: "cover"
      } satisfies CSSProperties)
    : undefined;

  return (
    <span aria-label={fallback} className={cn("avatar", `avatar--${size}`)} style={style}>
      {src ? null : fallback.slice(0, 2).toUpperCase()}
    </span>
  );
}
