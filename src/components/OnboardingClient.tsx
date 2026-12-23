"use client";

import { useActionState, useState } from "react";
import { createFamilyAction, joinFamilyAction } from "@/actions/family";
import { ErrorBanner, Field } from "./FormControls";
import BabyForm from "./BabyForm";

export default function OnboardingClient({
  step,
  userName,
}: {
  step: "family" | "baby";
  userName: string;
}) {
  const [tab, setTab] = useState<"create" | "join">("create");
  const [createState, createFormAction, createPending] = useActionState(createFamilyAction, null);
  const [joinState, joinFormAction, joinPending] = useActionState(joinFamilyAction, null);

  const inputClass =
    "w-full rounded-2xl border border-line bg-cream/60 px-4 py-3.5 text-base text-ink outline-none placeholder:text-muted/60 focus:border-primary focus:bg-white";

  if (step === "baby") {
    return (
      <div className="animate-fade-up">
        <div className="mb-8">
          <p className="text-sm text-muted">你好，{userName}</p>
          <h1 className="mt-2 text-2xl font-bold text-ink">为宝宝创建档案</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            填写宝宝的基本信息，之后可以随时在「我的」里修改
          </p>
        </div>
        <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_8px_30px_rgba(233,138,107,0.08)]">
          <BabyForm mode="create" from="onboarding" />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <p className="text-sm text-muted">你好，{userName}</p>
        <h1 className="mt-2 text-2xl font-bold text-ink">创建或加入一个家庭</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          家人加入同一个家庭后，就能共享宝宝的喂养记录
        </p>
      </div>

      <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_8px_30px_rgba(233,138,107,0.08)]">
        <div className="mb-5 flex rounded-2xl bg-cream-deep p-1">
          <button
            type="button"
            onClick={() => setTab("create")}
            className={`flex-1 rounded-xl py-2.5 text-sm transition ${
              tab === "create" ? "bg-white font-semibold text-primary-dark shadow-sm" : "text-muted"
            }`}
          >
            创建家庭
          </button>
          <button
            type="button"
            onClick={() => setTab("join")}
            className={`flex-1 rounded-xl py-2.5 text-sm transition ${
              tab === "join" ? "bg-white font-semibold text-primary-dark shadow-sm" : "text-muted"
            }`}
          >
            加入家庭
          </button>
        </div>

        {tab === "create" ? (
          <form action={createFormAction} className="space-y-4">
            <ErrorBanner message={createState?.error} />
            <Field label="家庭名称">
              <input
                name="name"
                type="text"
                required
                maxLength={20}
                placeholder="例如 小糯米的家"
                className={inputClass}
              />
            </Field>
            <button
              type="submit"
              disabled={createPending}
              className="w-full rounded-2xl bg-primary py-4 text-base font-semibold text-white shadow-lg shadow-primary/25 transition active:scale-[0.99] disabled:opacity-60"
            >
              {createPending ? "创建中..." : "创建家庭"}
            </button>
          </form>
        ) : (
          <form action={joinFormAction} className="space-y-4">
            <ErrorBanner message={joinState?.error} />
            <Field label="家庭邀请码" hint="向家人索取 8 位邀请码">
              <input
                name="inviteCode"
                type="text"
                required
                maxLength={16}
                autoCapitalize="characters"
                placeholder="例如 K7MP2QXD"
                className={`${inputClass} uppercase tracking-widest`}
              />
            </Field>
            <button
              type="submit"
              disabled={joinPending}
              className="w-full rounded-2xl bg-primary py-4 text-base font-semibold text-white shadow-lg shadow-primary/25 transition active:scale-[0.99] disabled:opacity-60"
            >
              {joinPending ? "加入中..." : "加入家庭"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
