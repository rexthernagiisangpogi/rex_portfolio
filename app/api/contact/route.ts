import { NextResponse } from "next/server";
import { Resend } from "resend";

import { ContactEmail } from "@/components/email/ContactEmail";
import { site } from "@/data/site";
import { CONTACT_TOPICS } from "@/lib/contact";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "The form data couldn't be read." }, { status: 400 });
  }

  // Bots fill in the hidden "company" field. Pretend it worked so they don't retry.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const message = clean(body.message, 5000);
  const rawTopic = clean(body.topic, 60);
  const topic = (CONTACT_TOPICS as readonly string[]).includes(rawTopic) ? rawTopic : undefined;

  if (!name) return NextResponse.json({ error: "Add your name." }, { status: 400 });
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Check your email address." }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json(
      { error: "Write a message of at least 10 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set, so the message was not sent.");
    return NextResponse.json({ error: "The contact form isn't connected yet." }, { status: 503 });
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL || `${site.name} portfolio <onboarding@resend.dev>`,
    to: site.email,
    replyTo: email,
    subject: topic ? `${topic}: message from ${name}` : `Portfolio message from ${name}`,
    react: ContactEmail({ name, email, message, topic }),
    text: `${name} (${email}) wrote${topic ? ` about: ${topic}` : ""}:\n\n${message}`,
  });

  if (error) {
    console.error("[contact] Resend error:", error);
    return NextResponse.json({ error: "The email service refused the message." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
