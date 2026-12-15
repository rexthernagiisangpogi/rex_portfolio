"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-paper-raised px-4 py-3">
      <div className="min-w-0">
        <p className="text-meta text-graphite">Email me directly</p>
        <a
          href={`mailto:${email}`}
          className="block truncate text-lg font-semibold tracking-tight hover:underline"
        >
          {email}
        </a>
      </div>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(email).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          })
        }
        aria-label={copied ? "Email address copied" : "Copy email address"}
        className="grid size-9 shrink-0 place-items-center rounded-full text-graphite transition-colors hover:bg-lime hover:text-black"
      >
        {copied ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}
