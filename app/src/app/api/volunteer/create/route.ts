import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import db from "@/lib/db";
import { getVolunteerUser } from "@/lib/volunteer-auth";

export async function POST(req: NextRequest) {
  const me = await getVolunteerUser();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ error: "Admin only · 仅管理员可操作" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as { username?: string; password?: string; role?: string };
    if (!body.username || !body.password) {
      return NextResponse.json({ error: "Username and password required" }, { status: 400 });
    }
    const role = body.role === "admin" ? "admin" : "volunteer";
    const passwordHash = createHash("sha256").update(body.password).digest("hex");

    db.prepare(
      "INSERT INTO volunteer (id, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(randomUUID(), body.username, passwordHash, role, Date.now());

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("UNIQUE")) {
      return NextResponse.json({ error: "Username already exists · 用户名已存在" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create volunteer" }, { status: 500 });
  }
}
