import "server-only";
import { cookies } from "next/headers";
import db from "./db";

export type VolunteerUser = {
  id: string;
  username: string;
  role: "admin" | "volunteer";
};

export async function getVolunteerUser(): Promise<VolunteerUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("vs_token")?.value;
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT v.id, v.username, v.role
       FROM volunteer_session vs
       JOIN volunteer v ON vs.volunteer_id = v.id
       WHERE vs.id = ? AND vs.expires_at > ?`
    )
    .get(token, Date.now()) as VolunteerUser | undefined;

  return row ?? null;
}
