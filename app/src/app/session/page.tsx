"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { IAgoraRTCClient, IMicrophoneAudioTrack } from "agora-rtc-sdk-ng";
import { HELP_TYPE_BY_ID, HelpType } from "@/lib/help-types";

function SessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("id") ?? "";
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const trackRef = useRef<IMicrophoneAudioTrack | null>(null);

  const [helpType, setHelpType] = useState<HelpType>("other");
  const meta = HELP_TYPE_BY_ID[helpType] ?? HELP_TYPE_BY_ID.other;

  useEffect(() => {
    setHelpType((sessionStorage.getItem("helpType") as HelpType | null) ?? "other");
  }, []);

  useEffect(() => {
    let mounted = true;
    const join = async () => {
      if (!sessionId) {
        router.replace("/");
        return;
      }
      const res = await fetch("/api/session/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, role: "user" }),
      });
      if (!res.ok) {
        setNotice("Unable to join session.");
        return;
      }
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
        if (mediaType === "audio" && speakerOn) user.audioTrack?.play();
      });
      client.on("user-unpublished", (user) => user.audioTrack?.stop());

      await client.join(data.agoraAppId, data.channelName, null, data.uid);
      const mic = await AgoraRTC.createMicrophoneAudioTrack();
      trackRef.current = mic;
      await client.publish([mic]);

      if (!mounted) {
        mic.close();
        await client.leave();
      }
    };
    void join();

    return () => {
      mounted = false;
      void clientRef.current?.leave();
      trackRef.current?.close();
    };
  }, [router, sessionId, speakerOn]);

  const endCall = async () => {
    await clientRef.current?.leave();
    trackRef.current?.close();
    router.push(`/result?id=${sessionId}`);
  };

  return (
    <main className="mx-auto min-h-screen max-w-sm bg-[#070b12] px-5 py-5 text-white">
      <div className="mb-3 flex items-center justify-between">
        <button className="text-3xl" onClick={() => router.back()}>‹</button>
        <span>🛡</span>
      </div>

      <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-extrabold">
        {meta.emoji} {meta.title} · {meta.titleZh}
      </div>

      <p className="text-center text-xl font-extrabold text-[#dcfce7]">
        <span className="mr-2 inline-block size-2.5 rounded-full bg-[#22c55e]" />Connected · 已连接
      </p>
      <p className="mt-1 text-center text-[13px] text-white/70">
        You are speaking with a volunteer · 您正在与志愿者通话
      </p>

      {notice && <p className="mt-3 rounded-xl border border-[#F59E0B] bg-[#fff7df] p-2 text-xs text-[#111827]">{notice}</p>}

      <div className="my-10 flex items-center justify-center gap-4">
        <div className="text-[42px] text-white/70">|||</div>
        <div className="grid size-[92px] place-items-center rounded-full border-[5px] border-[#1769FF] bg-gradient-to-br from-[#e0f2fe] to-[#bfdbfe] text-[46px]">👩</div>
        <div className="text-[42px] text-white/70">|||</div>
      </div>

      <div className="rounded-[14px] border border-white/20 bg-white/5 p-3 text-center text-[13px] leading-[1.7]">
        How can I help you today?<br />我今天能为您提供什么帮助？
      </div>

      <div className="mt-20 flex items-center justify-center gap-[18px]">
        <button onClick={() => setSpeakerOn((v) => !v)} className="grid size-[52px] place-items-center rounded-full bg-white text-2xl text-[#111827]">🔊</button>
        <button
          onClick={async () => {
            const next = !muted;
            setMuted(next);
            await trackRef.current?.setMuted(next);
          }}
          className="grid size-[52px] place-items-center rounded-full bg-white text-2xl text-[#111827]"
        >
          🎙️
        </button>
        <button onClick={endCall} className="grid size-[66px] place-items-center rounded-full bg-[#EF4444] text-2xl text-white">☎</button>
      </div>
      <div className="mt-2 flex justify-center gap-8 text-[11px] text-white/60">
        <span>Speaker · 扬声器</span>
        <span>Mute · 静音</span>
        <span>End · 结束</span>
      </div>
    </main>
  );
}

export default function SessionPage() {
  return (
    <Suspense>
      <SessionContent />
    </Suspense>
  );
}
