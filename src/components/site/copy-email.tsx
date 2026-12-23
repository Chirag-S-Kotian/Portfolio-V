"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = () =>
    // Inside the chain: there is no clipboard at all on a plain-http address.
    Promise.resolve().then(() => navigator.clipboard.writeText(email)).then(
      () => {
        setState("copied");
        setTimeout(() => setState("idle"), 2500);
      },
      () => setState("failed")
    );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={`mailto:${email}`} className="break-all text-xl font-bold underline underline-offset-8 sm:text-3xl">
        {email}
      </a>
      <button type="button" onClick={copy} className="needs-js btn border-2 border-current">
        {state === "copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
        <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Copy failed, select the address" : "Copy"}</span>
      </button>
    </div>
  );
}
