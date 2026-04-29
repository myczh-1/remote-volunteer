"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function ConnectingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("id");

  useEffect(() => {
    if (!requestId) {
      router.replace("/");
      return;
    }
    const timer = setInterval(async () => {
      const res = await fetch(`/api/request/status?id=${requestId}`);
      if (!res.ok) return;
      const data = (await res.json()) as { status: "waiting" | "matched"; sessionId?: string };
      if (data.status === "matched" && data.sessionId) {
        router.push(`/session?id=${data.sessionId}`);
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [requestId, router]);

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col px-5 py-6 text-center">
      <div className="flex-1" />
      <h2 className="text-[23px] font-extrabold leading-[1.18] tracking-[-0.04em]">Connecting you to a volunteer...</h2>
      <p className="mt-1 text-[15px] font-semibold text-[#1769FF]">正在为您连接志愿者…</p>
      <p className="mt-2 text-[13px] text-[#6B7280]">Please wait a moment · 请稍候</p>
      <div className="mx-auto my-9 size-[88px] animate-spin rounded-full border-8 border-[#dbeafe] border-t-[#1769FF] border-r-[#6ea8ff]" />
      <p className="text-[13px] text-[#6B7280]">Estimated wait time · 预计等待时间</p>
      <p className="font-bold">~ 30 seconds · 约 30 秒</p>
      <div className="flex-1" />
      <button
        onClick={() => router.push("/")}
        className="h-14 w-full rounded-[18px] border-[1.5px] border-[#EF4444] bg-white text-[17px] font-black text-[#EF4444]"
      >
        CANCEL
        <span className="block text-[13px] font-normal">取消</span>
      </button>
    </main>
  );
}

export default function ConnectingPage() {
  return (
    <Suspense>
      <ConnectingContent />
    </Suspense>
  );
}
