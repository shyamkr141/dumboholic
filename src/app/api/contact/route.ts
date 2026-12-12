import { NextResponse } from "next/server";
import { dbRun } from "@/lib/mysql";

export async function POST(req: Request) {
  const { name, email, subject, message } = await req.json();
  if (!name || !email || !message) {
    return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 });
  }
  await dbRun(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
    [name.trim(), email.trim(), (subject || "General Inquiry").trim(), message.trim()]
  );
  return NextResponse.json({ ok: true, message: "Thank you! Our team will respond within 24 hours." });
}
