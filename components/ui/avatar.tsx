"use client";

import { Avatar as AntAvatar } from "antd";
import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type AvatarProps = {
  fallback: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline";
  src?: string;
};

function avatarTone(seed: string) {
  const value = seed
    .split("")
    .reduce((accumulator, character) => accumulator + character.charCodeAt(0), 0);

  return value % 4;
}

export function Avatar({ fallback, size = "md", src, status }: AvatarProps) {
  const tone = avatarTone(fallback);
  const sizeMap = {
    lg: 56,
    md: 44,
    sm: 36,
    xl: 96,
    xs: 28
  } as const;
  const style = (
    src
      ? undefined
      : {
          backgroundImage: undefined
        }
  ) satisfies CSSProperties | undefined;

  return (
    <span className={cn("avatar-shell", `avatar-shell--${size}`)}>
      <AntAvatar
        aria-label={fallback}
        className={cn("avatar", `avatar--${size}`, !src && `avatar--tone-${tone}`)}
        shape="circle"
        size={sizeMap[size]}
        src={src}
        style={style}
      >
        {src ? null : fallback.slice(0, 2).toUpperCase()}
      </AntAvatar>
      {status ? <span className={cn("avatar__status", `is-${status}`)} /> : null}
    </span>
  );
}
