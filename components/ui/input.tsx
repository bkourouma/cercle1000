"use client";

import { Input as AntInput, Select as AntSelect } from "antd";
import { useId, useState } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type SharedProps = {
  className?: string;
  error?: string;
  hint?: string;
  label?: string;
  name: string;
};

type TextInputProps = SharedProps &
  InputHTMLAttributes<HTMLInputElement> & {
    type?: "date" | "datetime-local" | "email" | "number" | "password" | "text" | "url";
  };

type SelectProps = SharedProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    options: Array<{ label: string; value: string }>;
    type: "select";
  };

type TextAreaProps = SharedProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    type: "textarea";
  };

type InputProps = TextInputProps | SelectProps | TextAreaProps;

function omitSharedProps(value: InputProps) {
  const result = { ...value } as Record<string, unknown>;
  delete result.className;
  delete result.error;
  delete result.hint;
  delete result.label;
  return result;
}

function resolveInitialSelectValue(props: SelectProps) {
  if (typeof props.value === "string") {
    return props.value;
  }

  if (typeof props.defaultValue === "string") {
    return props.defaultValue;
  }

  return props.options[0]?.value ?? "";
}

function renderMessages({
  error,
  errorId,
  hint,
  hintId
}: {
  error?: string;
  errorId?: string;
  hint?: string;
  hintId?: string;
}) {
  return (
    <>
      {error ? (
        <span className="field-error" id={errorId}>
          {error}
        </span>
      ) : null}
      {!error && hint ? (
        <span className="field-hint" id={hintId}>
          {hint}
        </span>
      ) : null}
    </>
  );
}

export function Input(props: InputProps) {
  const { className, error, hint, label, name } = props;
  const generatedId = useId();
  const inputId = `${name}-${generatedId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  const controlClassName = cn("field-control", error && "field-control--error", className);
  const sanitizedProps = omitSharedProps(props);
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    "options" in props && props.type === "select" ? resolveInitialSelectValue(props) : ""
  );

  if ("options" in props && props.type === "select") {
    const isControlled = typeof props.value === "string";
    const selectedValue = isControlled ? String(props.value ?? "") : uncontrolledValue;

    return (
      <label className="field" htmlFor={inputId}>
        {label ? <span className="field-label">{label}</span> : null}
        <AntSelect
          aria-describedby={describedBy}
          className={cn(controlClassName, "field-control--select")}
          defaultValue={isControlled ? undefined : selectedValue || undefined}
          disabled={props.disabled}
          id={inputId}
          onChange={(value) => {
            if (!isControlled) {
              setUncontrolledValue(String(value));
            }
          }}
          options={props.options}
          popupMatchSelectWidth={false}
          size="large"
          status={error ? "error" : undefined}
          value={isControlled ? selectedValue || undefined : undefined}
        />
        <input name={name} type="hidden" value={selectedValue} />
        {renderMessages({ error, errorId, hint, hintId })}
      </label>
    );
  }

  if (props.type === "textarea") {
    const textareaProps = { ...sanitizedProps };
    delete textareaProps.type;

    return (
      <label className="field" htmlFor={inputId}>
        {label ? <span className="field-label">{label}</span> : null}
        <AntInput.TextArea
          {...(textareaProps as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          className={controlClassName}
          id={inputId}
          name={name}
          rows={props.rows ?? 5}
          suppressHydrationWarning
          status={error ? "error" : undefined}
        />
        {renderMessages({ error, errorId, hint, hintId })}
      </label>
    );
  }

  const inputProps = sanitizedProps as InputHTMLAttributes<HTMLInputElement>;

  return (
    <label className="field" htmlFor={inputId}>
      {label ? <span className="field-label">{label}</span> : null}
      {props.type === "password" ? (
        <AntInput.Password
          {...inputProps}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          className={controlClassName}
          id={inputId}
          name={name}
          size="large"
          suppressHydrationWarning
          status={error ? "error" : undefined}
        />
      ) : (
        <AntInput
          {...inputProps}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          className={controlClassName}
          id={inputId}
          name={name}
          size="large"
          suppressHydrationWarning
          status={error ? "error" : undefined}
          type={props.type ?? "text"}
        />
      )}
      {renderMessages({ error, errorId, hint, hintId })}
    </label>
  );
}
