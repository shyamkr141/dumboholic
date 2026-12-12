import { NextResponse } from "next/server";
import { getCurrentUser, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { dbRun } from "@/lib/mysql";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, phone } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  await dbRun("UPDATE users SET name = ?, phone = ? WHERE id = ?", [
    name.trim(),
    (phone || "").trim(),
    user.id,
  ]);

  const updated = { ...user, name: name.trim(), phone: (phone || "").trim() };
  const token = signSessionToken(updated);
  const res = NextResponse.json({ user: updated });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
