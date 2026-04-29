import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import db from "@/lib/db";
import type { VolunteerRow } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { username?: string; password?: string };
    if (!body.username || !body.password) {
      return NextResponse.json({ error: "Username and password required" }, { status: 400 });
    }

    const passwordHash = createHash("sha256").update(body.password).digest("hex");
    const vol = db
      .prepare("SELECT id, username, role FROM volunteer WHERE username = ? AND password_hash = ?")
      .get(body.username, passwordHash) as Pick<VolunteerRow, "id" | "username" | "role"> | undefined;

    if (!vol) {
      return NextResponse.json({ error: "Invalid username or password · 用户名或密码错误" }, { status: 401 });
    }

    const token = randomUUID();
    const now = Date.now();
    const expires = now + 7 * 24 * 60 * 60 * 1000; // 7 days
    db.prepare(
      "INSERT INTO volunteer_session (id, volunteer_id, created_at, expires_at) VALUES (?, ?, ?, ?)"
    ).run(token, vol.id, now, expires);

    const res = NextResponse.json({ id: vol.id, username: vol.username, role: vol.role });
    res.cookies.set("vs_token", token, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
