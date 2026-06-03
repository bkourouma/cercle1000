"use client";

import { Button as AntButton } from "antd";
import { useRouter } from "next/navigation";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-styles";

export type ButtonProps = {
  "aria-label"?: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  href?: string;
  rel?: string;
  size?: ButtonSize;
  target?: string;
  type?: "button" | "submit" | "reset";
  variant?: ButtonVariant;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type">;

function omitButtonOnlyProps(
  value: Omit<ButtonProps, "aria-label" | "children" | "className" | "disabled" | "href" | "rel" | "size" | "target" | "type" | "variant">
) {
  const result = { ...value } as Record<string, unknown>;
  delete result.color;
  return result;
}

export function Button({
  "aria-label": ariaLabel,
  children,
  className,
  disabled,
  href,
  onClick,
  rel,
  size = "md",
  target,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  const router = useRouter();
  const classes = buttonClasses({ className, size, variant });
  const antSize = size === "sm" ? "small" : size === "md" ? "middle" : "large";
  const isDanger = variant === "danger";
  const antType =
    variant === "primary" || variant === "accent"
      ? "primary"
      : variant === "ghost"
        ? "text"
      : "default";
  const sanitizedProps = omitButtonOnlyProps(props);

  const handleLinkClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event as never);

    if (
      event.defaultPrevented ||
      disabled ||
      !href ||
      target ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    const isInternalHref = href.startsWith("/") || href.startsWith("#");

    if (!isInternalHref) {
      return;
    }

    event.preventDefault();

    if (href.startsWith("#")) {
      window.location.hash = href.slice(1);
      return;
    }

    router.push(href);
  };

  if (href) {
    return (
      <AntButton
        aria-label={ariaLabel}
        className={classes}
        danger={isDanger}
        disabled={disabled}
        href={href}
        onClick={handleLinkClick}
        {...sanitizedProps}
        rel={rel}
        size={antSize}
        target={target}
        type={antType}
      >
        {children}
      </AntButton>
    );
  }

  return (
    <AntButton
      aria-label={ariaLabel}
      className={classes}
      danger={isDanger}
      disabled={disabled}
      htmlType={type}
      onClick={onClick}
      size={antSize}
      {...sanitizedProps}
      type={antType}
    >
      {children}
    </AntButton>
  );
}

type PresetButtonProps = Omit<ButtonProps, "variant">;

export function PrimaryButton(props: PresetButtonProps) {
  return <Button {...props} variant="primary" />;
}

export function SecondaryButton(props: PresetButtonProps) {
  return <Button {...props} variant="secondary" />;
}

export function GhostButton(props: PresetButtonProps) {
  return <Button {...props} variant="ghost" />;
}

type IconButtonProps = Omit<ButtonProps, "children" | "size" | "variant"> & {
  icon: ReactNode;
  size?: Extract<ButtonSize, "sm" | "md" | "lg">;
};

export function IconButton({ className, icon, size = "md", ...props }: IconButtonProps) {
  return (
    <Button
      {...props}
      className={cn("ds-button--icon", className)}
      size={size}
      variant="ghost"
    >
      {icon}
    </Button>
  );
}
