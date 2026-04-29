"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HELP_TYPES, HelpType } from "@/lib/help-types";

export default function CategoryPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<HelpType | null>(null);

  return (
    <main className="mx-auto min-h-screen max-w-sm px-5 pb-6 pt-5">
      <button className="mb-2 text-3xl" onClick={() => router.back()}>‹</button>
      <h2 className="text-center text-[23px] font-extrabold leading-[1.18] tracking-[-0.04em]">What do you need help with?</h2>
      <p className="mt-1 text-center text-[15px] font-semibold text-[#1769FF]">您需要什么帮助？</p>
      <p className="mt-1.5 text-center text-[13px] text-[#6B7280]">Please select one option · 请选择一项</p>

      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {HELP_TYPES.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelected(item.id)}
            className={`min-h-24 rounded-[14px] border px-2 py-2.5 text-center ${
              selected === item.id ? "border-[#1769FF] shadow-[0_0_0_3px_rgba(23,105,255,.12)]" : "border-[#DCE3EF]"
            } bg-gradient-to-b from-white to-[#f9fbff]`}
          >
            <div className="text-[27px]">{item.emoji}</div>
            <strong className="mt-1 block text-[13px]">{item.title}</strong>
            <p className="text-[11px] font-semibold text-[#1769FF]">{item.titleZh}</p>
            <p className="text-[10px] leading-[1.28] text-[#6B7280]">{item.descZh}</p>
          </button>
        ))}
      </div>

      <button
        disabled={!selected}
        onClick={() => {
          if (!selected) return;
          sessionStorage.setItem("helpType", selected);
          router.push("/confirm");
        }}
        className="mt-6 h-14 w-full rounded-[18px] bg-[#1769FF] text-[17px] font-black text-white disabled:cursor-not-allowed disabled:bg-[#9abdfb]"
      >
        CONTINUE
        <span className="block text-[13px] font-normal">继续</span>
      </button>
    </main>
  );
}
