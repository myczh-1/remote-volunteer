import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import db from "@/lib/db";

export async function POST(_req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("vs_token")?.value;
  if (token) {
    db.prepare("DELETE FROM volunteer_session WHERE id = ?").run(token);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("vs_token", "", { maxAge: 0, path: "/" });
  return res;
}
