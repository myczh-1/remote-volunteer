"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HELP_TYPE_BY_ID, HelpType } from "@/lib/help-types";
import { VolunteerShell } from "@/components/VolunteerShell";

type Req = { id: string; helpType: HelpType; createdAt: number; lang: string };

export default function VolunteerPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<Req[]>([]);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/request/list");
      if (!res.ok) return;
      setRequests((await res.json()) as Req[]);
    };
    void load();
    const timer = setInterval(() => void load(), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <VolunteerShell>
      {/* Header */}
      <header className="border-b border-[#dde3ed] bg-white px-7 py-4 shrink-0">
        <h3 className="text-[16px] font-bold text-[#111827]">New Requests · 新请求</h3>
        <p className="mt-0.5 text-[12px] text-[#6b7280]">
          Incoming help requests from travelers · 来自旅客的求助请求
        </p>
      </header>

      {/* Request list */}
      <div className="flex-1 overflow-y-auto p-7">
        {requests.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 text-5xl">🔔</div>
            <p className="text-[15px] font-semibold text-[#374151]">No pending requests · 暂无待处理请求</p>
            <p className="mt-1.5 text-[13px] text-[#9ca3af]">Waiting for new requests... · 等待新请求...</p>
          </div>
        ) : (
          <div className="grid gap-3 max-w-2xl">
            {requests.map((r) => {
              const meta = HELP_TYPE_BY_ID[r.helpType] ?? HELP_TYPE_BY_ID.other;
              const elapsed = Math.floor((Date.now() - r.createdAt) / 1000);
              const waitStr = elapsed < 60 ? `${elapsed}s ago` : `${Math.floor(elapsed / 60)}m ago`;
              return (
                <div key={r.id} className="flex items-center gap-4 rounded-2xl border border-[#dde3ed] bg-white px-5 py-4 shadow-sm">
                  <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#f0f4f9] text-[26px]">
                    {meta.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-[14px] text-[#111827]">
                      {meta.title} · {meta.titleZh}
                    </strong>
                    <p className="mt-0.5 text-[12px] text-[#6b7280]">
                      {meta.descZh} · Lang: {r.lang.toUpperCase()}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[11px] text-[#9ca3af]">{waitStr}</p>
                    <p className="text-[10px] text-[#9ca3af]">{new Date(r.createdAt).toLocaleTimeString()}</p>
                  </div>
                  <button
                    className="shrink-0 h-10 rounded-[11px] bg-[#1769FF] px-5 text-[13px] font-black text-white hover:bg-[#1259e0] transition-colors"
                    onClick={async () => {
                      const res = await fetch("/api/request/accept", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ requestId: r.id }),
                      });
                      if (!res.ok) return;
                      const data = (await res.json()) as { sessionId: string };
                      sessionStorage.setItem("helpType", r.helpType);
                      sessionStorage.setItem("lang", r.lang);
                      router.push(`/volunteer/session?id=${data.sessionId}`);
                    }}
                  >
                    ACCEPT · 接受
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </VolunteerShell>
  );
}
