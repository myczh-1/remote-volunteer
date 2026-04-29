"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HELP_TYPE_BY_ID, HelpType } from "@/lib/help-types";

export default function ConfirmPage() {
  const router = useRouter();
  const [helpType, setHelpType] = useState<HelpType>("other");
  const [c1, setC1] = useState(false);
  const [c2, setC2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("helpType") as HelpType | null;
    if (!stored || !HELP_TYPE_BY_ID[stored]) {
      router.replace("/category");
      return;
    }
    setHelpType(stored);
  }, [router]);

  const meta = HELP_TYPE_BY_ID[helpType];

  return (
    <main className="mx-auto min-h-screen max-w-sm px-5 pb-6 pt-5">
      <button className="mb-2 text-3xl" onClick={() => router.back()}>‹</button>
      <h2 className="text-center text-[23px] font-extrabold leading-[1.18] tracking-[-0.04em]">Confirm before we connect you</h2>
      <p className="mt-1 text-center text-[14px] font-semibold text-[#1769FF]">连接前请确认</p>

      <div className="mt-3 flex items-center gap-3 rounded-[14px] border border-[#DCE3EF] bg-white p-3">
        <div className="text-4xl">{meta.emoji}</div>
        <div>
          <strong className="text-[15px]">{meta.title} · {meta.titleZh}</strong>
          <p className="mt-1 text-xs leading-[1.35] text-[#6B7280]">{meta.description} · {meta.descZh}</p>
        </div>
      </div>

      <div className="mt-3.5 rounded-[14px] border border-[#F59E0B] bg-[#fff7df] p-3 text-xs leading-[1.6]">
        <strong className="mb-1.5 block text-[#92400e]">⚠️ IMPORTANT · 重要提示</strong>
        Do NOT share verification codes or make any money transfers. This service is for language assistance only.
        <br />
        <span className="text-[#92400e]">请勿提供验证码或进行任何转账。本服务仅提供语言协助。</span>
      </div>

      <div className="mt-3.5 grid gap-3">
        <label className="flex gap-2.5 text-xs leading-[1.5]">
          <input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>I understand I will not provide verification codes or make payments.<br /><span className="text-[#6B7280]">我了解不会提供验证码或付款。</span></span>
        </label>
        <label className="flex gap-2.5 text-xs leading-[1.5]">
          <input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>I understand this service is for language assistance only.<br /><span className="text-[#6B7280]">我了解本服务仅提供语言协助。</span></span>
        </label>
      </div>

      {error && (
        <p className="mt-3 rounded-[10px] bg-[#fef2f2] px-3 py-2 text-xs text-[#dc2626]">
          {error}
        </p>
      )}

      <button
        disabled={!c1 || !c2 || loading}
        onClick={async () => {
          setError(null);
          setLoading(true);
          try {
            const lang = localStorage.getItem("lang") ?? "en";
            const res = await fetch("/api/request", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ helpType, lang }),
            });
            if (!res.ok) {
              const body = await res.json().catch(() => ({})) as { error?: string };
              setError(body.error ?? "Something went wrong. Please try again. · 出错了，请重试。");
              return;
            }
            const data = (await res.json()) as { requestId: string };
            sessionStorage.setItem("helpType", helpType);
            router.push(`/connecting?id=${data.requestId}`);
          } catch {
            setError("Network error. Please check your connection and try again. · 网络错误，请检查连接后重试。");
          } finally {
            setLoading(false);
          }
        }}
        className="mt-8 h-14 w-full rounded-[18px] bg-[#1769FF] text-[17px] font-black text-white disabled:cursor-not-allowed disabled:bg-[#9abdfb]"
      >
        {loading ? (
          <>Connecting… <span className="block text-[13px] font-normal">连接中…</span></>
        ) : (
          <>CONTINUE <span className="block text-[13px] font-normal">继续</span></>
        )}
      </button>
    </main>
  );
}
