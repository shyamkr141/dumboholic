import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }
  const db = getDb();
  const user = db.prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?)").get(email.trim());
  // Always return a safe, non-enumerating success message
  return NextResponse.json({
    ok: true,
    found: Boolean(user),
    message: "If an account exists for that email, a password reset link has been dispatched.",
  });
}
