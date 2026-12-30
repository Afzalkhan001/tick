"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { CheckResult } from "@/app/setup/actions";
import { Field } from "./Field";

export interface FieldSpec {
  name: string;
  label: string;
  hint: string;
  digits?: boolean;
  maxLength: number;
}

interface Props {
  action: (previous: CheckResult, form: FormData) => Promise<CheckResult>;
  fields: FieldSpec[];
  submit: string;
  working: string;
  /** Sample answers that fill the form in, by button label. */
  samples: Record<string, Record<string, string>>;
}

export function CheckForm({ action, fields, submit, working, samples }: Props) {
  const [result, send, pending] = useActionState(action, {});
  const [values, setValues] = useState<Record<string, string>>({});
  const [changed, setChanged] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // After a failed check, go to the field that needs fixing.
  useEffect(() => {
    setChanged(false);
    if (result.field) form.current?.querySelector<HTMLInputElement>(`#${result.field}`)?.focus();
  }, [result]);

  function fill(next: Record<string, string>) {
    setValues((now) => ({ ...now, ...next }));
    setChanged(true);
  }

  return (
    <>
      <form
        ref={form}
        action={(data) => {
          if (!pending) send(data);
        }}
        noValidate
      >
        {fields.map(({ digits, ...field }) => (
          <Field
            key={field.name}
            {...field}
            inputMode={digits ? "numeric" : undefined}
            autoCapitalize="characters"
            value={values[field.name] ?? ""}
            error={!changed && result.field === field.name ? result.message : undefined}
            onChange={(event) => fill({ [field.name]: event.target.value })}
          />
        ))}
        <button className="button" type="submit" aria-disabled={pending}>
          {pending ? working : submit}
        </button>
        <p className="setup-live" role="status">
          {!pending && !changed && result.message}
        </p>
      </form>

      <div className="sample">
        <p>Sample data. Please don't enter real details. Fill in:</p>
        <div>
          {Object.entries(samples).map(([label, sample]) => (
            <button key={label} type="button" onClick={() => fill(sample)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
