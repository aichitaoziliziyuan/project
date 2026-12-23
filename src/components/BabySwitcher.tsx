"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setCurrentBabyAction } from "@/actions/baby";

export default function BabySwitcher({
  babies,
  currentId,
}: {
  babies: { id: string; name: string }[];
  currentId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (babies.length <= 1) return null;

  return (
    <select
      value={currentId}
      disabled={pending}
      aria-label="切换宝宝"
      onChange={(e) => {
        const id = e.target.value;
        startTransition(async () => {
          await setCurrentBabyAction(id);
          router.refresh();
        });
      }}
      className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink outline-none"
    >
      {babies.map((b) => (
        <option key={b.id} value={b.id}>
          {b.name}
        </option>
      ))}
    </select>
  );
}
