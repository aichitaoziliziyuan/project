"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/actions/auth";
import { ErrorBanner } from "./FormControls";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, null);

  const inputClass =
    "w-full rounded-2xl border border-line bg-cream/60 px-4 py-3.5 text-base text-ink outline-none placeholder:text-muted/60 focus:border-primary focus:bg-white";

  return (
    <form action={formAction} className="space-y-4">
      <ErrorBanner message={state?.error} />

      {mode === "register" && (
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium text-ink">
            你的称呼
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={20}
            autoComplete="nickname"
            placeholder="例如 妈妈 / 爸爸"
            className={inputClass}
          />
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-ink">
          邮箱
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="name@example.com"
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-ink">
          密码
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={mode === "register" ? 6 : undefined}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder={mode === "register" ? "至少 6 位" : "请输入密码"}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 w-full rounded-2xl bg-primary py-4 text-base font-semibold text-white shadow-lg shadow-primary/25 transition active:scale-[0.99] disabled:opacity-60"
      >
        {pending ? "请稍候..." : mode === "login" ? "登录" : "注册并开始"}
      </button>

      <p className="pt-2 text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            还没有账号？
            <Link href="/register" className="font-medium text-primary-dark">
              去注册
            </Link>
          </>
        ) : (
          <>
            已有账号？
            <Link href="/login" className="font-medium text-primary-dark">
              直接登录
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
