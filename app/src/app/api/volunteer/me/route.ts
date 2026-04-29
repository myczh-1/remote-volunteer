import { NextRequest, NextResponse } from "next/server";
import { getVolunteerUser } from "@/lib/volunteer-auth";

export async function GET(_req: NextRequest) {
  const user = await getVolunteerUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(user);
}
