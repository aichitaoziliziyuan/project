"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBabyAction, updateBabyAction } from "@/actions/baby";
import { ErrorBanner, Field } from "./FormControls";

export type BabyFormData = {
  id: string;
  name: string;
  birthDate: string; // YYYY-MM-DD
  gender?: string | null;
  birthWeight?: number | null;
  birthHeight?: number | null;
};

export default function BabyForm({
  mode,
  baby,
  from = "me",
  onDone,
}: {
  mode: "create" | "edit";
  baby?: BabyFormData;
  from?: "onboarding" | "me";
  onDone?: () => void;
}) {
  const action = mode === "create" ? createBabyAction : updateBabyAction;
  const [state, formAction, pending] = useActionState(action, null);
  const router = useRouter();
  const [gender, setGender] = useState(baby?.gender ?? "");
  const handled = useRef(false);

  useEffect(() => {
    if (!state?.ok || handled.current) return;
    handled.current = true;
    if (from === "onboarding") {
      router.replace("/home");
      return;
    }
    onDone?.();
    router.refresh();
  }, [state, from, onDone, router]);

  const inputClass =
    "w-full rounded-2xl border border-line bg-cream/60 px-4 py-3 text-base text-ink outline-none placeholder:text-muted/60 focus:border-primary focus:bg-white";

  return (
    <form action={formAction} className="space-y-4">
      {mode === "edit" && baby && <input type="hidden" name="babyId" value={baby.id} />}
      <ErrorBanner message={state?.error} />

      <Field label="宝宝昵称">
        <input
          name="name"
          type="text"
          required
          maxLength={20}
          defaultValue={baby?.name}
          placeholder="例如 小糯米"
          className={inputClass}
        />
      </Field>

      <Field label="出生日期">
        <input
          name="birthDate"
          type="date"
          required
          defaultValue={baby?.birthDate}
          className={inputClass}
        />
      </Field>

      <Field label="性别" hint="可选">
        <input type="hidden" name="gender" value={gender} />
        <div className="flex rounded-2xl bg-cream-deep p-1">
          {[
            { value: "FEMALE", label: "女宝" },
            { value: "MALE", label: "男宝" },
            { value: "", label: "暂不填" },
          ].map((opt) => (
            <button
              key={opt.value || "none"}
              type="button"
              onClick={() => setGender(opt.value)}
              className={`flex-1 rounded-xl py-2.5 text-sm transition ${
                gender === opt.value
                  ? "bg-white font-semibold text-primary-dark shadow-sm"
                  : "text-muted"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="出生体重" hint="kg，可选">
          <input
            name="birthWeight"
            type="number"
            inputMode="decimal"
            step="0.01"
            defaultValue={baby?.birthWeight ?? undefined}
            placeholder="3.2"
            className={inputClass}
          />
        </Field>
        <Field label="出生身长" hint="cm，可选">
          <input
            name="birthHeight"
            type="number"
            inputMode="decimal"
            step="0.1"
            defaultValue={baby?.birthHeight ?? undefined}
            placeholder="50"
            className={inputClass}
          />
        </Field>
      </div>

      <div className="flex gap-3 pt-1">
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="flex-1 rounded-2xl border border-line bg-white py-3.5 text-base font-medium text-muted"
          >
            取消
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-2xl bg-primary py-3.5 text-base font-semibold text-white shadow-lg shadow-primary/25 transition active:scale-[0.99] disabled:opacity-60"
        >
          {pending ? "保存中..." : mode === "create" ? "创建宝宝档案" : "保存修改"}
        </button>
      </div>
    </form>
  );
}
