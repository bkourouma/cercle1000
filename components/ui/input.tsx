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
    type?: "text" | "email" | "password";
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

export function Input(props: InputProps) {
  const { className, error, hint, label, name } = props;
  const controlClassName = cn("field-control", error && "field-control--error", className);
  const sanitizedProps = omitSharedProps(props);

  return (
    <label className="field">
      {label ? <span className="field-label">{label}</span> : null}
      {"options" in props && props.type === "select" ? (
        (() => {
          const selectProps = { ...sanitizedProps };
          delete selectProps.options;
          delete selectProps.type;

          return (
            <select
              {...(selectProps as SelectHTMLAttributes<HTMLSelectElement>)}
              className={controlClassName}
              name={name}
            >
              {props.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          );
        })()
      ) : props.type === "textarea" ? (
        (() => {
          const textareaProps = { ...sanitizedProps };
          delete textareaProps.type;

          return (
            <textarea
              {...(textareaProps as TextareaHTMLAttributes<HTMLTextAreaElement>)}
              className={controlClassName}
              name={name}
              rows={props.rows ?? 5}
            />
          );
        })()
      ) : (
        <input
          {...(sanitizedProps as InputHTMLAttributes<HTMLInputElement>)}
          className={controlClassName}
          name={name}
          type={props.type ?? "text"}
        />
      )}
      {error ? <span className="field-error">{error}</span> : null}
      {!error && hint ? <span className="muted">{hint}</span> : null}
    </label>
  );
}
