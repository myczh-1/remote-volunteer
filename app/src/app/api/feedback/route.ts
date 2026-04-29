import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { sessionId?: string; result?: "good" | "bad" };
    if (!body.sessionId || !body.result) {
      return NextResponse.json({ error: "sessionId and result are required" }, { status: 400 });
    }
    if (!["good", "bad"].includes(body.result)) {
      return NextResponse.json({ error: "Invalid result" }, { status: 400 });
    }

    const updated = db
      .prepare("UPDATE session SET result = ?, endedAt = ? WHERE id = ?")
      .run(body.result, Date.now(), body.sessionId);

    if (updated.changes === 0) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const reqId = db.prepare("SELECT requestId FROM session WHERE id = ?").get(body.sessionId) as { requestId: string };
    db.prepare("UPDATE request SET status = 'closed' WHERE id = ?").run(reqId.requestId);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 });
  }
}
