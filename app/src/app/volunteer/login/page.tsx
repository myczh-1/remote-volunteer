"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function VolunteerLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/volunteer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Login failed");
        return;
      }
      router.replace("/volunteer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-screen flex-col items-center justify-center bg-[#f0f4f9]">
      <div className="w-full max-w-sm rounded-2xl border border-[#dde3ed] bg-white px-8 py-10 shadow-lg">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#1769FF] to-[#5EA1FF] font-black text-white text-xl">
            H
          </div>
          <p className="text-[18px] font-bold text-[#111827]">Volunteer Login</p>
          <p className="text-[13px] text-[#6b7280]">志愿者登录</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#374151]">
              Username · 用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full rounded-[10px] border border-[#dde3ed] px-3 py-2.5 text-[14px] outline-none focus:border-[#1769FF] focus:ring-2 focus:ring-[#1769FF]/20"
              placeholder="admin"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#374151]">
              Password · 密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-[10px] border border-[#dde3ed] px-3 py-2.5 text-[14px] outline-none focus:border-[#1769FF] focus:ring-2 focus:ring-[#1769FF]/20"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-[10px] bg-[#fef2f2] p-3 text-[13px] text-[#dc2626]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[10px] bg-[#1769FF] py-2.5 text-[14px] font-bold text-white hover:bg-[#1259e0] disabled:opacity-60 transition-colors"
          >
            {loading ? "Logging in… · 登录中…" : "Log In · 登录"}
          </button>
        </form>
      </div>
    </main>
  );
}
