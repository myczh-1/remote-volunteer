"use client";

import { useEffect, useState } from "react";
import { VolunteerShell } from "@/components/VolunteerShell";

type SessionRecord = {
  id: string;
  requestId: string;
  startedAt: number | null;
  endedAt: number | null;
  result: "good" | "bad" | null;
  helpType: string;
  lang: string;
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/volunteer/history")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: SessionRecord[]) => setSessions(data))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (ms: number | null) =>
    ms ? new Date(ms).toLocaleString() : "—";

  return (
    <VolunteerShell>
      <header className="border-b border-[#dde3ed] bg-white px-7 py-4 shrink-0">
        <h3 className="text-[16px] font-bold text-[#111827]">My History · 我的历史</h3>
        <p className="mt-0.5 text-[12px] text-[#6b7280]">Sessions you have handled · 您处理过的通话记录</p>
      </header>

      <div className="flex-1 overflow-y-auto p-7">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="size-8 animate-spin rounded-full border-4 border-[#dbeafe] border-t-[#1769FF]" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 text-5xl">📋</div>
            <p className="text-[15px] font-semibold text-[#374151]">No history yet · 暂无记录</p>
            <p className="mt-1.5 text-[13px] text-[#9ca3af]">Sessions you accept will appear here · 接受的通话将在此显示</p>
          </div>
        ) : (
          <div className="max-w-2xl space-y-3">
            {sessions.map((s) => (
              <div key={s.id} className="rounded-2xl border border-[#dde3ed] bg-white px-5 py-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-[#111827]">
                      {s.helpType.toUpperCase()} · {s.lang.toUpperCase()}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6b7280]">Started: {fmt(s.startedAt)}</p>
                    {s.endedAt && (
                      <p className="text-[11px] text-[#6b7280]">Ended: {fmt(s.endedAt)}</p>
                    )}
                  </div>
                  {s.result && (
                    <span className={`rounded-full px-3 py-1 text-[12px] font-bold ${
                      s.result === "good"
                        ? "bg-[#dcfce7] text-[#15803d]"
                        : "bg-[#fef2f2] text-[#dc2626]"
                    }`}>
                      {s.result === "good" ? "👍 Good" : "👎 Bad"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </VolunteerShell>
  );
}
