import { person } from "@/data/site";
import { isHoneypotFilled, validateLetter, type LetterInput } from "@/lib/letter";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  let body: LetterInput;
  try {
    body = (await request.json()) as LetterInput;
  } catch {
    return Response.json({ error: "Please send the letter as JSON." }, { status: 400 });
  }

  if (isHoneypotFilled(body)) {
    return Response.json({ ok: true });
  }

  const errors = validateLetter(body);
  if (Object.keys(errors).length > 0) {
    return Response.json({ error: "Please check the letter.", errors }, { status: 400 });
  }

  const limited = rateLimit(clientIp(request));
  if (!limited.ok) {
    return Response.json(
      { error: "Too many letters from this address. Try again later." },
      { status: 429 },
    );
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return Response.json(
      {
        error:
          "The letter could not be sent because mail is not configured. Please email directly.",
      },
      { status: 503 },
    );
  }

  const name = body.name.trim();
  const email = body.email.trim();
  const message = body.message.trim();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Saad Sayed <onboarding@resend.dev>",
      to: [person.email],
      reply_to: email,
      subject: `Portfolio letter from ${name}`,
      text: `${message}\n\nFrom: ${name} <${email}>`,
    }),
  });

  if (!response.ok) {
    return Response.json(
      { error: "The letter could not be sent. Please email directly." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
