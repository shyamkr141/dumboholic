import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { SESSION_COOKIE_NAME, signSessionToken, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }
    const db = getDb();
    const user = db
      .prepare("SELECT id, name, email, phone, password_hash, role FROM users WHERE LOWER(email) = LOWER(?)")
      .get(email.trim()) as
      | { id: number; name: string; email: string; phone: string; password_hash: string; role: "customer" | "admin" }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
    };
    const token = signSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to login right now." }, { status: 500 });
  }
}
