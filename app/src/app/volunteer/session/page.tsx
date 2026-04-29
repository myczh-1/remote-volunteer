"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { IAgoraRTCClient, IMicrophoneAudioTrack } from "agora-rtc-sdk-ng";
import { HELP_TYPE_BY_ID, HelpType, langLabel } from "@/lib/help-types";

const fmt = (seconds: number) => {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
};

function VolunteerSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("id") ?? "";
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const trackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const [sec, setSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [helpType, setHelpType] = useState<HelpType>("other");
  const [lang, setLang] = useState("en");
  const meta = HELP_TYPE_BY_ID[helpType] ?? HELP_TYPE_BY_ID.other;

  useEffect(() => {
    setHelpType((sessionStorage.getItem("helpType") as HelpType | null) ?? "other");
    setLang(sessionStorage.getItem("lang") ?? "en");
  }, []);

  // Auth guard - redirect to login if not authenticated
  useEffect(() => {
    fetch("/api/volunteer/me").then((r) => {
      if (!r.ok) router.replace("/volunteer/login");
    });
  }, [router]);

  useEffect(() => {
    const timer = setInterval(() => setSec((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const pair = useMemo(() => `English ⇄ ${langLabel(lang)}`, [lang]);

  useEffect(() => {
    const join = async () => {
      if (!sessionId) {
        router.replace("/volunteer");
        return;
      }
      const res = await fetch("/api/session/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, role: "volunteer" }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { agoraAppId: string; channelName: string; uid: number };
      if (!data.agoraAppId) {
        setNotice("Agora App ID is empty. Showing demo call UI only.");
        return;
      }

      const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;

      const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      clientRef.current = client;
      client.on("user-published", async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        if (mediaType === "audio") user.audioTrack?.play();
      });
      await client.join(data.agoraAppId, data.channelName, null, data.uid);
      const mic = await AgoraRTC.createMicrophoneAudioTrack();
      trackRef.current = mic;
      await client.publish([mic]);
    };
    void join();

    return () => {
      void clientRef.current?.leave();
      trackRef.current?.close();
    };
  }, [router, sessionId]);

  return (
    <main className="flex h-screen flex-col bg-[#070b12] text-white">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-8 py-4">
        <button className="text-3xl leading-none" onClick={() => router.back()}>‹</button>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-extrabold">
            {meta.emoji} {meta.title} · {meta.titleZh}
          </span>
          <span className="rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-extrabold">{pair}</span>
        </div>
        <div className="font-mono text-[15px]">{fmt(sec)} 🛡</div>
      </div>

      {/* Center */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        {/* Status */}
        <p className="text-[18px] font-extrabold text-[#dcfce7]">
          <span className="mr-2 inline-block size-2.5 rounded-full bg-[#22c55e]" />
          Connected · 已连接
        </p>
        <p className="text-[13px] text-white/60">You are assisting a traveler · 您正在协助一位旅客</p>

        {/* Audio visualizer + avatar */}
        <div className="flex items-center gap-8">
          <div className="text-[48px] text-white/40">|||</div>
          <div className="grid size-[100px] place-items-center rounded-full border-[5px] border-[#22c55e] bg-gradient-to-br from-[#e0f2fe] to-[#bfdbfe] text-[48px]">
            👨
          </div>
          <div className="text-[48px] text-white/40">|||</div>
        </div>

        {/* Sample phrase */}
        <div className="w-full max-w-md rounded-[14px] border border-white/20 bg-white/5 p-4 text-center text-[13px] leading-[1.8]">
          I can&apos;t find the taxi pickup point.<br />我找不到出租车上车点。
        </div>

        {notice && (
          <p className="w-full max-w-md rounded-xl border border-[#F59E0B] bg-[#fff7df] p-3 text-xs text-[#111827]">{notice}</p>
        )}
      </div>

      {/* Controls */}
      <div className="shrink-0 border-t border-white/10 py-6">
        <div className="flex items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-1.5">
            <button className="grid size-[56px] place-items-center rounded-full bg-white text-2xl text-[#111827]">🔊</button>
            <span className="text-[11px] text-white/50">Speaker · 扬声器</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={async () => {
                const next = !muted;
                setMuted(next);
                await trackRef.current?.setMuted(next);
              }}
              className={`grid size-[56px] place-items-center rounded-full text-2xl transition-colors ${
                muted ? "bg-[#374151] text-white/50" : "bg-white text-[#111827]"
              }`}
            >
              🎙️
            </button>
            <span className="text-[11px] text-white/50">{muted ? "Unmute · 取消静音" : "Mute · 静音"}</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={async () => {
                await clientRef.current?.leave();
                trackRef.current?.close();
                router.push("/volunteer");
              }}
              className="h-[56px] rounded-full bg-[#EF4444] px-7 text-[14px] font-black hover:bg-[#dc2626] transition-colors"
            >
              ☎ End Call
            </button>
            <span className="text-[11px] text-white/50">End Call · 结束通话</span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function VolunteerSessionPage() {
  return (
    <Suspense>
      <VolunteerSessionContent />
    </Suspense>
  );
}
