"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

export type VolunteerUser = {
  id: string;
  username: string;
  role: "admin" | "volunteer";
};

type NavItem = {
  key: string;
  icon: string;
  label: string;
  labelZh: string;
  href: string;
  adminOnly?: boolean;
};

const NAV: NavItem[] = [
  { key: "requests",  icon: "▣", label: "Requests",  labelZh: "请求",  href: "/volunteer" },
  { key: "history",   icon: "◴", label: "History",   labelZh: "历史",  href: "/volunteer/history" },
  { key: "settings",  icon: "⚙", label: "Settings",  labelZh: "设置",  href: "/volunteer/settings" },
  { key: "admin",     icon: "🔑", label: "Admin",     labelZh: "管理",  href: "/volunteer/admin", adminOnly: true },
];

export function VolunteerShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<VolunteerUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/volunteer/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: VolunteerUser | null) => {
        if (!data) {
          router.replace("/volunteer/login");
          return;
        }
        setUser(data);
        setLoading(false);
      })
      .catch(() => router.replace("/volunteer/login"));
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f0f4f9]">
        <div className="size-8 animate-spin rounded-full border-4 border-[#dbeafe] border-t-[#1769FF]" />
      </div>
    );
  }

  const handleLogout = async () => {
    await fetch("/api/volunteer/logout", { method: "POST" });
    router.replace("/volunteer/login");
  };

  const visible = NAV.filter((n) => !n.adminOnly || user?.role === "admin");

  return (
    <main className="flex h-screen overflow-hidden bg-[#f0f4f9]">
      {/* Sidebar */}
      <aside className="flex w-56 shrink-0 flex-col bg-[#0b1220] px-4 py-6 text-[#e5e7eb]">
        {/* Logo */}
        <div className="mb-8 flex items-center gap-2.5">
          <div className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#1769FF] to-[#5EA1FF] font-black text-white text-sm">
            H
          </div>
          <div>
            <p className="text-[13px] font-bold text-white">City Help</p>
            <p className="text-[10px] text-[#6b7280]">Volunteer Panel · 志愿者</p>
          </div>
        </div>

        {/* Online badge */}
        <div className="mb-5 rounded-[10px] bg-[#0f1f12] px-3 py-2 text-[12px] font-bold text-[#4ade80]">
          ● Online · 在线
        </div>

        {/* Nav */}
        <nav className="space-y-0.5">
          {visible.map((item) => {
            const active = pathname === item.href || (item.href !== "/volunteer" && pathname.startsWith(item.href));
            return (
              <button
                key={item.key}
                onClick={() => router.push(item.href)}
                className={`flex w-full items-center gap-2 rounded-[10px] px-3 py-2.5 text-[13px] text-left transition-colors ${
                  active
                    ? "bg-[#1f2a44] font-semibold text-white"
                    : "text-[#9ca3af] hover:bg-[#1a2436] hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label} · {item.labelZh}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* User + logout */}
        <div className="rounded-[10px] border border-white/10 p-3">
          <p className="mb-0.5 text-[12px] font-semibold text-white">{user?.username}</p>
          <p className="mb-3 text-[10px] text-[#6b7280] capitalize">{user?.role}</p>
          <button
            onClick={handleLogout}
            className="w-full rounded-[8px] bg-[#1f2a44] py-1.5 text-[12px] text-[#9ca3af] hover:text-white transition-colors"
          >
            ↪ Log out · 退出
          </button>
        </div>
      </aside>

      {/* Content */}
      <section className="flex flex-1 flex-col overflow-hidden">
        {children}
      </section>
    </main>
  );
}
