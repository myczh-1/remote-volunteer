import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import db from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { helpType?: string; lang?: string };
    const { helpType, lang } = body;
    if (!helpType || typeof helpType !== "string") {
      return NextResponse.json({ error: "helpType is required" }, { status: 400 });
    }

    const requestId = uuidv4();
    const now = Date.now();
    db.prepare("INSERT INTO request (id, helpType, lang, status, createdAt) VALUES (?, ?, ?, 'waiting', ?)").run(requestId, helpType, typeof lang === "string" && lang ? lang : "en", now);

    return NextResponse.json({ requestId });
  } catch {
    return NextResponse.json({ error: "Failed to create request" }, { status: 500 });
  }
}
