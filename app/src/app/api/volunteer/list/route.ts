import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getVolunteerUser } from "@/lib/volunteer-auth";
import type { VolunteerRow } from "@/lib/db";

export async function GET(_req: NextRequest) {
  const me = await getVolunteerUser();
  if (!me || me.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const rows = db
    .prepare("SELECT id, username, role, created_at FROM volunteer ORDER BY created_at ASC")
    .all() as Pick<VolunteerRow, "id" | "username" | "role" | "created_at">[];

  return NextResponse.json(rows);
}
