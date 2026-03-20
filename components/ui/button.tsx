import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonProps = {
  children: ReactNode;
  className?: string;
  href?: string;
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "outline" | "ghost" | "accent";
};

export function buttonClasses({
  className,
  size = "md",
  variant = "primary"
}: Pick<ButtonProps, "className" | "size" | "variant">) {
  return cn("ds-button", `ds-button--${variant}`, `ds-button--${size}`, className);
}

export function Button({
  children,
  className,
  href,
  size = "md",
  type = "button",
  variant = "primary"
}: ButtonProps) {
  const classes = buttonClasses({ className, size, variant });

  if (href) {
    return (
      <Link className={classes} href={href}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} type={type}>
      {children}
    </button>
  );
}
