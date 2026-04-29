import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import db from "@/lib/db";
import { getVolunteerUser } from "@/lib/volunteer-auth";

export async function POST(req: NextRequest) {
  const me = await getVolunteerUser();
  if (!me) {
    return NextResponse.json({ error: "Unauthorized · 请先登录" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { requestId?: string };
    if (!body.requestId) {
      return NextResponse.json({ error: "requestId is required" }, { status: 400 });
    }

    const existing = db
      .prepare("SELECT status, sessionId FROM request WHERE id = ?")
      .get(body.requestId) as { status: string; sessionId: string | null } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
    if (existing.status !== "waiting") {
      return NextResponse.json({ error: "Request already accepted", sessionId: existing.sessionId }, { status: 409 });
    }

    const sessionId = uuidv4();
    const now = Date.now();
    const tx = db.transaction(() => {
      db.prepare(
        "INSERT INTO session (id, requestId, volunteer_id, startedAt) VALUES (?, ?, ?, ?)"
      ).run(sessionId, body.requestId, me.id, now);
      db.prepare("UPDATE request SET status = 'matched', sessionId = ? WHERE id = ?").run(
        sessionId,
        body.requestId
      );
    });
    tx();

    return NextResponse.json({ sessionId });
  } catch {
    return NextResponse.json({ error: "Failed to accept request" }, { status: 500 });
  }
}
