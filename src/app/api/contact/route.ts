import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const { name, email, subject, message } = await req.json();
  if (!name || !email || !message) {
    return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 });
  }
  const db = getDb();
  db.prepare("INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)").run(
    name.trim(),
    email.trim(),
    (subject || "General Inquiry").trim(),
    message.trim()
  );
  return NextResponse.json({ ok: true, message: "Thank you! Our team will respond within 24 hours." });
}
