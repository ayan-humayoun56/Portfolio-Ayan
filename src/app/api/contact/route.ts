import { NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_TOPICS = new Set([
  "AI / LLM application",
  "RAG & retrieval",
  "Backend & APIs",
  "Full-stack web",
  "Full-time role",
  "Something else",
]);
const RATE_LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const rateLimit = new Map<string, { count: number; resetAt: number }>();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

function getIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string, now: number) {
  for (const [key, bucket] of rateLimit) {
    if (bucket.resetAt <= now) rateLimit.delete(key);
  }
  const bucket = rateLimit.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    rateLimit.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_LIMIT) return true;
  bucket.count += 1;
  return false;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("invalid_json", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) return jsonError("invalid_payload", 400);
  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? cleanText(input.name) : "";
  const email = typeof input.email === "string" ? cleanText(input.email) : "";
  const org = typeof input.org === "string" ? cleanText(input.org) : "";
  const message = typeof input.message === "string" ? cleanText(input.message) : "";
  const website = typeof input.website === "string" ? cleanText(input.website) : "";
  const elapsedMs = typeof input.elapsedMs === "number" && Number.isFinite(input.elapsedMs) ? input.elapsedMs : 0;
  const topics = Array.isArray(input.topics) && input.topics.every((topic): topic is string => typeof topic === "string")
    ? input.topics
    : null;

  // Bots that fill the honeypot or submit implausibly fast receive a silent success.
  if (website || elapsedMs < 2500) return NextResponse.json({ ok: true });

  if (name.length < 2 || name.length > 80) return jsonError("invalid_name", 400);
  if (email.length > 120 || !emailPattern.test(email)) return jsonError("invalid_email", 400);
  if (org.length > 120) return jsonError("invalid_org", 400);
  if (!topics || topics.some((topic) => !ALLOWED_TOPICS.has(topic))) return jsonError("invalid_topics", 400);
  if (message.length < 10 || message.length > 1200) return jsonError("invalid_message", 400);

  if (isRateLimited(getIp(request), Date.now())) return jsonError("rate_limited", 429);

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !recipient) return jsonError("not_configured", 503);

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Organization: ${org || "Not provided"}`,
    `Topics: ${topics.length ? topics.join(", ") : "Not selected"}`,
    "",
    message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [recipient],
        reply_to: email,
        subject: `New portfolio message from ${name}`,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return jsonError("send_failed", 502);
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("send_failed", 502);
  }
}

// This in-memory limiter is best effort; serverless deployments need a shared store for strict limits.
