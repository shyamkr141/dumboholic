import { NextResponse } from "next/server";
import { dbGet } from "@/lib/mysql";

export async function POST(req: Request) {
  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }
  const user = await dbGet("SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [email.trim()]);
  return NextResponse.json({
    ok: true,
    found: Boolean(user),
    message: "If an account exists for that email, a password reset link has been dispatched.",
  });
}
