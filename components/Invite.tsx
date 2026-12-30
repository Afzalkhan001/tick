"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { openInvite } from "@/app/actions";

export function Invite() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"ready" | "checking" | "opening">("ready");
  const input = useRef<HTMLInputElement>(null);

  // The page falls away and leaves the gold, which then opens the invitation.
  useEffect(() => {
    if (state !== "opening") return;
    document.documentElement.dataset.opening = "";
    return () => {
      delete document.documentElement.dataset.opening;
    };
  }, [state]);

  function refuse(message: string) {
    setState("ready");
    setError(message);
    input.current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (state !== "ready") return;
    if (!code.trim()) return refuse("Enter the code from your invitation.");
    setState("checking");
    try {
      const next = await openInvite(code);
      if (!next) return refuse("We don't have that code. Check it with whoever invited you.");
      setState("opening");
      router.push(next);
    } catch {
      refuse("We couldn't check the code. Check your connection and try again.");
    }
  }

  return (
    <form className="code" onSubmit={submit} noValidate>
      <label htmlFor="code">Your invite code</label>
      <div className="code-field">
        <input
          id="code"
          ref={input}
          value={code}
          maxLength={12}
          autoComplete="off"
          autoCapitalize="characters"
          enterKeyHint="go"
          spellCheck={false}
          readOnly={state !== "ready"}
          aria-invalid={Boolean(error)}
          aria-describedby="code-note"
          onChange={(event) => {
            setCode(event.target.value);
            setError("");
          }}
        />
        <button type="submit">Open</button>
      </div>
      <p id="code-note" role="status" data-error={Boolean(error)}>
        {error || (state === "checking" && "Checking") || (state === "opening" && "Opening")}
      </p>
    </form>
  );
}
