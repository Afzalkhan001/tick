import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  hint: string;
  error?: string;
}

export function Field({ name, label, hint, error, ...input }: Props) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-note`}
        {...input}
      />
      <p id={`${name}-note`} data-error={Boolean(error)}>
        {error ?? hint}
      </p>
    </div>
  );
}
