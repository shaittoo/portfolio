import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { hasRedis, pipeline } from "@/lib/redis";
import { profile } from "@/data/portfolio";
import { CONTACT_TOPICS, checkContact, type ContactTopic } from "@/lib/contact";

// How many messages one visitor can send per hour before being told to email instead.
const PER_HOUR = 5;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/**
 * Sends the contact form to Shaina's inbox through Resend (resend.com).
 * Needs RESEND_API_KEY in Vercel. Without it the route answers 503 and the form
 * falls back to opening the visitor's email app, so the page never breaks.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  // Hidden field that only bots fill in. Pretend it worked so they move on.
  if (text(body.company, 200)) return NextResponse.json({ ok: true });

  const name = text(body.name, 100).replace(/[\r\n]+/g, " ").trim();
  const email = text(body.email, 200).trim();
  const message = text(body.message, 2000).trim();
  const topic: ContactTopic = CONTACT_TOPICS.includes(body.topic as ContactTopic) ? (body.topic as ContactTopic) : "Other";
  const booking = body.booking === true;

  const errors = checkContact({ name, email, message });
  if (Object.keys(errors).length) return NextResponse.json({ error: "invalid", errors }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  if (hasRedis) {
    // The IP is hashed and the counter expires after an hour; nothing readable is kept.
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const id = createHash("sha256").update(ip).digest("hex").slice(0, 24);
    try {
      const [count] = await pipeline([
        ["INCR", `contact:${id}`],
        ["EXPIRE", `contact:${id}`, 3600, "NX"],
      ]);
      if (Number(count?.result) > PER_HOUR) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    } catch {
      // If Redis is down, still let the message through.
    }
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO ?? profile.email],
      reply_to: email,
      subject: `${topic}: ${name}`,
      text: [
        `From: ${name} <${email}>`,
        `Topic: ${topic}`,
        booking ? "They also want to book a call. Check Calendly." : null,
        "",
        message,
      ]
        .filter((line) => line !== null)
        .join("\n"),
    }),
  });

  if (!res.ok) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
