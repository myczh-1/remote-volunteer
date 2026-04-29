"use client";

import { useEffect, useState, FormEvent } from "react";
import { VolunteerShell } from "@/components/VolunteerShell";
import type { VolunteerRow } from "@/lib/db";

type VolunteerItem = Pick<VolunteerRow, "id" | "username" | "role" | "created_at">;

export default function AdminPage() {
  const [volunteers, setVolunteers] = useState<VolunteerItem[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"volunteer" | "admin">("volunteer");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const loadList = async () => {
    const res = await fetch("/api/volunteer/list");
    if (res.ok) setVolunteers((await res.json()) as VolunteerItem[]);
  };

  useEffect(() => { void loadList(); }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setCreating(true);
    try {
      const res = await fetch("/api/volunteer/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to create");
        return;
      }
      setSuccess(`Account "${username}" created · 账号已创建`);
      setUsername("");
      setPassword("");
      await loadList();
    } finally {
      setCreating(false);
    }
  };

  return (
    <VolunteerShell>
      <header className="border-b border-[#dde3ed] bg-white px-7 py-4 shrink-0">
        <h3 className="text-[16px] font-bold text-[#111827]">Admin · 管理</h3>
        <p className="mt-0.5 text-[12px] text-[#6b7280]">Manage volunteer accounts · 管理志愿者账号</p>
      </header>

      <div className="flex-1 overflow-y-auto p-7">
        <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
          {/* Create form */}
          <div className="rounded-2xl border border-[#dde3ed] bg-white px-6 py-5">
            <p className="mb-5 text-[13px] font-bold text-[#374151] uppercase tracking-wide">
              Create Account · 创建账号
            </p>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#374151]">Username · 用户名</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full rounded-[10px] border border-[#dde3ed] px-3 py-2 text-[13px] outline-none focus:border-[#1769FF] focus:ring-2 focus:ring-[#1769FF]/20"
                  placeholder="volunteer01"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#374151]">Password · 密码</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-[10px] border border-[#dde3ed] px-3 py-2 text-[13px] outline-none focus:border-[#1769FF] focus:ring-2 focus:ring-[#1769FF]/20"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#374151]">Role · 角色</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "volunteer" | "admin")}
                  className="w-full rounded-[10px] border border-[#dde3ed] px-3 py-2 text-[13px] outline-none focus:border-[#1769FF]"
                >
                  <option value="volunteer">Volunteer · 志愿者</option>
                  <option value="admin">Admin · 管理员</option>
                </select>
              </div>

              {error && (
                <div className="rounded-[10px] bg-[#fef2f2] p-2.5 text-[12px] text-[#dc2626]">{error}</div>
              )}
              {success && (
                <div className="rounded-[10px] bg-[#f0fdf4] p-2.5 text-[12px] text-[#15803d]">{success}</div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full rounded-[10px] bg-[#1769FF] py-2.5 text-[13px] font-bold text-white hover:bg-[#1259e0] disabled:opacity-60 transition-colors"
              >
                {creating ? "Creating… · 创建中…" : "Create · 创建"}
              </button>
            </form>
          </div>

          {/* Volunteer list */}
          <div className="rounded-2xl border border-[#dde3ed] bg-white px-6 py-5">
            <p className="mb-5 text-[13px] font-bold text-[#374151] uppercase tracking-wide">
              All Accounts · 全部账号 ({volunteers.length})
            </p>
            <div className="space-y-2">
              {volunteers.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-[10px] bg-[#f8fafc] px-3 py-2.5"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-[#111827]">{v.username}</p>
                    <p className="text-[11px] text-[#6b7280]">
                      {new Date(v.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      v.role === "admin"
                        ? "bg-[#fef9c3] text-[#854d0e]"
                        : "bg-[#dbeafe] text-[#1d4ed8]"
                    }`}
                  >
                    {v.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </VolunteerShell>
  );
}
