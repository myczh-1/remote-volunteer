"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { VolunteerShell, VolunteerUser } from "@/components/VolunteerShell";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<VolunteerUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch("/api/volunteer/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: VolunteerUser | null) => setUser(data));
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/volunteer/logout", { method: "POST" });
    router.replace("/volunteer/login");
  };

  return (
    <VolunteerShell>
      <header className="border-b border-[#dde3ed] bg-white px-7 py-4 shrink-0">
        <h3 className="text-[16px] font-bold text-[#111827]">Settings · 设置</h3>
        <p className="mt-0.5 text-[12px] text-[#6b7280]">Account information · 账号信息</p>
      </header>

      <div className="flex-1 overflow-y-auto p-7">
        <div className="max-w-md space-y-4">
          {/* Account card */}
          <div className="rounded-2xl border border-[#dde3ed] bg-white px-6 py-5">
            <p className="mb-4 text-[13px] font-bold text-[#374151] uppercase tracking-wide">Account · 账号</p>
            <div className="space-y-3">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#6b7280]">Username · 用户名</span>
                <span className="font-semibold text-[#111827]">{user?.username ?? "—"}</span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="text-[#6b7280]">Role · 角色</span>
                <span className="font-semibold capitalize text-[#111827]">{user?.role ?? "—"}</span>
              </div>
            </div>
          </div>

          {/* Logout */}
          <div className="rounded-2xl border border-[#fecaca] bg-white px-6 py-5">
            <p className="mb-3 text-[13px] font-bold text-[#374151] uppercase tracking-wide">Session · 会话</p>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full rounded-[10px] bg-[#EF4444] py-2.5 text-[13px] font-bold text-white hover:bg-[#dc2626] disabled:opacity-60 transition-colors"
            >
              {loggingOut ? "Logging out… · 退出中…" : "↪ Log out · 退出登录"}
            </button>
          </div>
        </div>
      </div>
    </VolunteerShell>
  );
}
