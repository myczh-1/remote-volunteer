import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { sessionId?: string; role?: "user" | "volunteer" };
    if (!body.sessionId || !body.role) {
      return NextResponse.json({ error: "sessionId and role are required" }, { status: 400 });
    }

    const existing = db.prepare("SELECT id FROM session WHERE id = ?").get(body.sessionId) as { id: string } | undefined;
    if (!existing) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (body.role === "user") {
      db.prepare("UPDATE session SET userJoined = 1 WHERE id = ?").run(body.sessionId);
    } else {
      db.prepare("UPDATE session SET volunteerJoined = 1 WHERE id = ?").run(body.sessionId);
    }

    return NextResponse.json({
      agoraAppId: process.env.NEXT_PUBLIC_AGORA_APP_ID ?? "",
      channelName: body.sessionId,
      uid: Math.floor(Math.random() * 1000000) + 1,
    });
  } catch {
    return NextResponse.json({ error: "Failed to join session" }, { status: 500 });
  }
}
