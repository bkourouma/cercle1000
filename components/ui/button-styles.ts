import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "accent";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

type ButtonStyleProps = {
  className?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
};

export function buttonClasses({
  className,
  size = "md",
  variant = "primary"
}: ButtonStyleProps) {
  return cn("ds-button", `ds-button--${variant}`, `ds-button--${size}`, className);
}
