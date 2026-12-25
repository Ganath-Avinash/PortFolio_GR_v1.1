import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid" }, { status: 400 });
  }

  // Spam trap: real visitors never fill this hidden field. Pretend it worked.
  if (clean(body.website, 200)) {
    return NextResponse.json({ success: true });
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const role = clean(body.role, 100);
  const subject = clean(body.subject, 150);
  const message = clean(body.message, 3000);

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Please fill in your name, email and message" }, { status: 400 });
  }
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: "That email address does not look right" }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json({ error: "Your message is a little short" }, { status: 400 });
  }

  try {
    const { error } = await resend.emails.send({
      from: "Portfolio Contact Form <onboarding@resend.dev>",
      to: "ganathavinash.gr@gmail.com",
      subject: subject ? `Portfolio: ${subject}` : `New message from ${name}`,
      replyTo: email,
      text: `Name: ${name}\nEmail: ${email}\nRole: ${role || "Not provided"}\n\n${message}`,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: "The mail service refused the message" }, { status: 502 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact route error:", error);
    return NextResponse.json({ error: "Something went wrong on the server" }, { status: 500 });
  }
}
