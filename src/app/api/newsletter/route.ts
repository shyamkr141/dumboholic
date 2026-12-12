import { NextResponse } from "next/server";
import { dbRun } from "@/lib/mysql";

export async function POST(req: Request) {
  const { email } = await req.json();
  if (!email || !String(email).includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  await dbRun("INSERT OR IGNORE INTO newsletter (email) VALUES (?)", [
    String(email).trim().toLowerCase(),
  ]);
  return NextResponse.json({ ok: true, message: "Welcome to the Dumboholic Insider Club!" });
}
