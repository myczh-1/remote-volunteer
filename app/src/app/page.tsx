"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LANG_OPTIONS } from "@/lib/help-types";

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const stored = localStorage.getItem("lang");
    if (stored) {
      setLang(stored);
      return;
    }
    const navLang = navigator.language.toLowerCase();
    const detected = LANG_OPTIONS.find((v) => navLang.startsWith(v.code))?.code ?? "en";
    setLang(detected);
    localStorage.setItem("lang", detected);
  }, []);

  const label = useMemo(() => LANG_OPTIONS.find((v) => v.code === lang)?.label ?? "English", [lang]);

  return (
    <main className="mx-auto min-h-screen max-w-sm px-5 pb-6 pt-8">
      <div className="mb-7 flex items-center gap-2.5">
        <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#1769FF] to-[#5EA1FF] font-black text-white">H</div>
        <div>
          <p className="text-sm font-extrabold">City Help Service · 城市求助</p>
          <p className="text-[11px] text-[#6B7280]">Provided by local volunteers · 本地志愿者提供</p>
        </div>
      </div>

      <div className="relative mx-auto mb-5 h-[92px] w-[205px] border-b-2 border-[#b7d4ff]">
        <div className="absolute bottom-0 left-0 h-[38px] w-[70px] rounded-t-[30px] bg-[#e8f2ff]" />
        <div className="absolute bottom-0 right-0 h-[48px] w-[70px] rounded-t-[30px] bg-[#e8f2ff]" />
        <div className="absolute bottom-0 left-[85px] h-20 w-4 bg-[#dbeafe] [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)] border-2 border-[#83b8ff]" />
        <div className="absolute right-9 top-5 text-[28px] text-[#6aa6ff] -rotate-12">✈</div>
      </div>

      <h2 className="text-center text-[23px] font-extrabold leading-[1.18] tracking-[-0.04em]">Need help in your language?</h2>
      <p className="mt-1 text-center text-[15px] font-semibold text-[#1769FF]">需要用您的语言获得帮助？</p>
      <p className="mt-2 text-center text-[13px] leading-[1.45] text-[#6B7280]">Real-time assistance from local volunteers.<br />本地志愿者实时语言协助。</p>

      <div className="mt-8">
        <label className="flex h-[45px] items-center justify-between rounded-[13px] border border-[#DCE3EF] bg-white px-3.5 text-sm">
          <span>🌐 {label}</span>
          <select
            value={lang}
            onChange={(e) => {
              setLang(e.target.value);
              localStorage.setItem("lang", e.target.value);
            }}
            className="bg-transparent text-sm outline-none"
          >
            {LANG_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        onClick={() => router.push("/category")}
        className="mt-3 h-14 w-full rounded-[18px] bg-[#1769FF] text-[17px] font-black text-white shadow-[0_10px_22px_rgba(23,105,255,.25)]"
      >
        GET HELP
        <span className="block text-[13px] font-normal">请求帮助</span>
      </button>

      <p className="mt-3 text-center text-[11px] text-[#6B7280]">🛡 Safe · Private · Non-transactional · 安全 · 私密 · 非交易性</p>
    </main>
  );
}
