"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { CONTACT_TOPICS } from "@/lib/contact";
import { cn } from "@/lib/utils";

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

const field =
  "w-full rounded-md border border-rule bg-paper px-4 py-3 text-ink placeholder:text-graphite/70 transition-colors focus:border-ink focus:outline-none focus-visible:outline-none";

export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus({ state: "sending" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "The message didn't send.");
      form.reset();
      setStatus({ state: "sent" });
    } catch (err) {
      setStatus({
        state: "error",
        message: err instanceof Error ? err.message : "The message didn't send.",
      });
    }
  }

  if (status.state === "sent") {
    return (
      <div role="status" className="rounded-lg bg-lime p-8 text-black">
        <p className="font-display text-2xl font-black uppercase">Message sent.</p>
        <p className="mt-2 text-graphite">I reply to every message within two working days.</p>
        <Button variant="outline" className="mt-6" onClick={() => setStatus({ state: "idle" })}>
          Write another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <fieldset>
        <legend className="mb-2.5">What can I help with?</legend>
        <div className="flex flex-wrap gap-2">
          {CONTACT_TOPICS.map((topic, i) => (
            <label key={topic} className="cursor-pointer">
              <input
                type="radio"
                name="topic"
                value={topic}
                defaultChecked={i === 0}
                className="peer sr-only"
              />
              <span className="inline-flex h-9 items-center rounded-full border border-rule px-4 text-meta text-graphite transition-colors peer-checked:border-ink peer-checked:bg-lime peer-checked:font-semibold peer-checked:text-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:text-ink">
                {topic}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="grid gap-2">
          <span>Name</span>
          <input name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="grid gap-2">
          <span>Email</span>
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            className={field}
          />
        </label>
      </div>
      <label className="grid gap-2">
        <span>Message</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          placeholder="Tell me about the role or project, the timeline, and anything else that helps."
          className={cn(field, "resize-y")}
        />
      </label>
      {/* Spam trap: hidden from people, filled in by bots. */}
      <label className="absolute -left-[9999px]" aria-hidden>
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" disabled={status.state === "sending"}>
          {status.state === "sending" ? "Sending…" : "Send message"}
        </Button>
        <p aria-live="polite" className="text-meta">
          {status.state === "error" && (
            <span className="text-ink">
              {status.message} You can also write to{" "}
              <a href={`mailto:${email}`} className="link">
                {email}
              </a>
              .
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
