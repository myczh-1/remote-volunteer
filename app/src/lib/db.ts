import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "crypto";
import Database from "better-sqlite3";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "volunteer.db");
const db = new Database(dbPath);

db.exec(`
CREATE TABLE IF NOT EXISTS request (
  id TEXT PRIMARY KEY,
  helpType TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'waiting',
  sessionId TEXT,
  createdAt INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS session (
  id TEXT PRIMARY KEY,
  requestId TEXT NOT NULL,
  volunteer_id TEXT,
  userJoined INTEGER DEFAULT 0,
  volunteerJoined INTEGER DEFAULT 0,
  startedAt INTEGER,
  endedAt INTEGER,
  result TEXT
);

CREATE TABLE IF NOT EXISTS volunteer (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'volunteer',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS volunteer_session (
  id TEXT PRIMARY KEY,
  volunteer_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
`);

// Migrate: add volunteer_id to session if missing
const sessionCols = db.prepare("PRAGMA table_info(session)").all() as { name: string }[];
if (!sessionCols.find((c) => c.name === "volunteer_id")) {
  db.exec("ALTER TABLE session ADD COLUMN volunteer_id TEXT");
}

// Seed default admin if no volunteers exist
const adminCount = (db.prepare("SELECT COUNT(*) as c FROM volunteer").get() as { c: number }).c;
if (adminCount === 0) {
  const adminUsername = process.env.ADMIN_USERNAME ?? "admin";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  const passwordHash = createHash("sha256").update(adminPassword).digest("hex");
  db.prepare(
    "INSERT INTO volunteer (id, username, password_hash, role, created_at) VALUES (?, ?, ?, 'admin', ?)"
  ).run(randomUUID(), adminUsername, passwordHash, Date.now());
}

export default db;

export type RequestRow = {
  id: string;
  helpType: string;
  lang: string;
  status: "waiting" | "matched" | "closed";
  sessionId: string | null;
  createdAt: number;
};

export type SessionRow = {
  id: string;
  requestId: string;
  volunteer_id: string | null;
  userJoined: number;
  volunteerJoined: number;
  startedAt: number | null;
  endedAt: number | null;
  result: "good" | "bad" | null;
};

export type VolunteerRow = {
  id: string;
  username: string;
  password_hash: string;
  role: "admin" | "volunteer";
  created_at: number;
};
