import { NextResponse } from "next/server";
import db, { RequestRow } from "@/lib/db";

export async function GET() {
  try {
    const rows = db.prepare("SELECT id, helpType, lang, status, sessionId, createdAt FROM request WHERE status = 'waiting' ORDER BY createdAt ASC").all() as RequestRow[];
    return NextResponse.json(rows);
  } catch {
    return NextResponse.json({ error: "Failed to list requests" }, { status: 500 });
  }
}
