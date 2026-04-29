import { NextRequest, NextResponse } from "next/server";
import db, { RequestRow } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const row = db.prepare("SELECT id, status, sessionId FROM request WHERE id = ?").get(id) as Pick<RequestRow, "id" | "status" | "sessionId"> | undefined;
    if (!row) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    return NextResponse.json(row.sessionId ? { status: row.status, sessionId: row.sessionId } : { status: row.status });
  } catch {
    return NextResponse.json({ error: "Failed to get request status" }, { status: 500 });
  }
}
