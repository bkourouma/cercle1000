"use client";

import { Checkbox } from "antd";
import { useId } from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type CheckboxFieldProps = {
  className?: string;
  error?: string;
  hint?: string;
  label: ReactNode;
  name: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function CheckboxField({
  className,
  error,
  hint,
  id,
  label,
  name,
  onChange,
  ...props
}: CheckboxFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `${name}-${generatedId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("checkbox-field", className)}>
      <Checkbox
        {...props}
        aria-describedby={describedBy}
        className="checkbox-field__label checkbox-field__label--antd"
        id={inputId}
        name={name}
        onChange={
          onChange
            ? (event) => onChange(event as unknown as ChangeEvent<HTMLInputElement>)
            : undefined
        }
      >
        <span className="checkbox-field__text">{label}</span>
      </Checkbox>
      {error ? (
        <span className="field-error" id={errorId}>
          {error}
        </span>
      ) : null}
      {!error && hint ? (
        <span className="checkbox-field__hint" id={hintId}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}
