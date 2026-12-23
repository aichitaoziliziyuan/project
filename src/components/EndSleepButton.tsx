"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { endSleepAction } from "@/actions/records";

export default function EndSleepButton({ recordId }: { recordId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError("");
          startTransition(async () => {
            const res = await endSleepAction(recordId);
            if (!res.ok) {
              setError(res.error ?? "操作失败");
              return;
            }
            router.refresh();
          });
        }}
        className="rounded-2xl bg-[#7e6aa0] px-4 py-2.5 text-sm font-semibold text-white active:scale-95 disabled:opacity-60"
      >
        {pending ? "记录中..." : "醒来了"}
      </button>
      {error && <span className="mt-1 text-xs text-[#c0564b]">{error}</span>}
    </div>
  );
}
