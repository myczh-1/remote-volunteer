"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function ResultContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("id") ?? "";
  const [done, setDone] = useState(false);

  const submit = async (result: "good" | "bad") => {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, result }),
    });
    if (res.ok) setDone(true);
  };

  return (
    <main className="mx-auto min-h-screen max-w-sm px-5 py-6">
      <h2 className="mt-10 text-center text-[23px] font-extrabold leading-[1.18] tracking-[-0.04em]">Did we help you?</h2>
      <p className="mt-1 text-center text-[15px] font-semibold text-[#1769FF]">我们帮到您了吗？</p>
      <p className="mt-2 text-center text-[13px] text-[#6B7280]">Your feedback helps us improve this service.<br />您的反馈帮助我们持续改进。</p>
      {!done ? (
        <>
          <button onClick={() => submit("good")} className="mt-8 flex h-[105px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-[#16A34A] bg-white font-extrabold text-[#14532d]">
            <span className="text-[34px]">👍</span>
            <span>Yes, thank you! · 有帮助，谢谢！</span>
          </button>
          <button onClick={() => submit("bad")} className="mt-3.5 flex h-[105px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-[#EF4444] bg-white font-extrabold text-[#7f1d1d]">
            <span className="text-[34px]">👎</span>
            <span>No, not really · 没有帮助</span>
          </button>
        </>
      ) : (
        <p className="mt-10 rounded-[14px] bg-white p-5 text-center text-sm font-semibold">
          Thanks for your feedback. · 感谢您的反馈！
        </p>
      )}
      <div className="mt-5 flex h-[42px] items-center justify-between rounded-xl border border-[#DCE3EF] bg-white px-3 text-[13px] text-[#374151]">
        <span>🚩 Report an issue · 举报问题</span>
        <span>›</span>
      </div>
      <p className="mt-10 text-center text-[13px] text-[#6B7280]">Thank you for using our service! · 感谢使用本服务！</p>
    </main>
  );
}

export default function ResultPage() {
  return (
    <Suspense>
      <ResultContent />
    </Suspense>
  );
}
