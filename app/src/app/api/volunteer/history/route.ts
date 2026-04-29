import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getVolunteerUser } from "@/lib/volunteer-auth";

export async function GET(_req: NextRequest) {
  const me = await getVolunteerUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = db
    .prepare(
      `SELECT s.id, s.requestId, s.startedAt, s.endedAt, s.result,
              r.helpType, r.lang
       FROM session s
       JOIN request r ON s.requestId = r.id
       WHERE s.volunteer_id = ?
       ORDER BY s.startedAt DESC
       LIMIT 100`
    )
    .all(me.id);

  return NextResponse.json(rows);
}
