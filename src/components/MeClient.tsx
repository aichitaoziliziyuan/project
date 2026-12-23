"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteBabyAction, setCurrentBabyAction } from "@/actions/baby";
import { leaveFamilyAction, regenerateInviteCodeAction, removeMemberAction } from "@/actions/family";
import { logoutAction } from "@/actions/auth";
import { calcAgeText } from "@/lib/format";
import BabyForm, { type BabyFormData } from "./BabyForm";

export type MeBaby = BabyFormData & {
  birthWeight?: number | null;
  birthHeight?: number | null;
};

export type MeMember = {
  userId: string;
  name: string;
  email: string;
  role: string;
  joinedAt: string;
};

export default function MeClient({
  user,
  family,
  role,
  babies,
  currentBabyId,
  members,
}: {
  user: { id: string; name: string; email: string };
  family: { name: string; inviteCode: string };
  role: string;
  babies: MeBaby[];
  currentBabyId: string | null;
  members: MeMember[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editingBabyId, setEditingBabyId] = useState<string | null>(null);
  const [addingBaby, setAddingBaby] = useState(false);
  const [copied, setCopied] = useState(false);
  const isOwner = role === "OWNER";

  function run(fn: () => Promise<{ ok?: boolean; error?: string } | null | void>) {
    if (pending) return;
    startTransition(async () => {
      const res = await fn();
      if (res && res.error) window.alert(res.error);
      router.refresh();
    });
  }

  function copyInviteCode() {
    const code = family.inviteCode;
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(done).catch(() => window.prompt("复制邀请码", code));
    } else {
      window.prompt("复制邀请码发给家人", code);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-32 pt-6 md:px-8 lg:px-10 lg:pb-12">
      <header>
        <h1 className="text-2xl font-bold text-ink">我的</h1>
      </header>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
      {/* 个人信息 */}
      <section className="flex items-center gap-4 rounded-[28px] border border-line/70 bg-white p-5 shadow-[0_2px_10px_rgba(75,58,49,0.03)]">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xl font-bold text-primary-dark">
          {user.name.slice(0, 1)}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-ink">{user.name}</p>
          <p className="mt-0.5 truncate text-sm text-muted">{user.email}</p>
        </div>
      </section>

      {/* 宝宝档案 */}
      <section className="rounded-[28px] border border-line/70 bg-white p-5 shadow-[0_2px_10px_rgba(75,58,49,0.03)]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-ink">宝宝档案</h2>
          {!addingBaby && (
            <button
              type="button"
              onClick={() => {
                setAddingBaby(true);
                setEditingBabyId(null);
              }}
              className="rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary-dark"
            >
              + 添加宝宝
            </button>
          )}
        </div>

        <div className="space-y-3">
          {babies.map((baby) => {
            const isCurrent = baby.id === currentBabyId;
            const editing = editingBabyId === baby.id;
            return (
              <div key={baby.id} className="rounded-2xl border border-line bg-cream/40 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-butter text-base font-bold text-[#a07b2f]">
                    {baby.name.slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold text-ink">{baby.name}</p>
                      {isCurrent && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-white">
                          当前
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {calcAgeText(new Date(baby.birthDate))} · 生日 {baby.birthDate}
                      {baby.gender === "MALE" ? " · 男宝" : baby.gender === "FEMALE" ? " · 女宝" : ""}
                    </p>
                    {(baby.birthWeight || baby.birthHeight) && (
                      <p className="mt-0.5 text-xs text-muted">
                        出生
                        {baby.birthWeight ? ` ${baby.birthWeight}kg` : ""}
                        {baby.birthHeight ? ` ${baby.birthHeight}cm` : ""}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {!isCurrent && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => setCurrentBabyAction(baby.id))}
                      className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-primary-dark disabled:opacity-50"
                    >
                      切换为当前
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBabyId(editing ? null : baby.id);
                      setAddingBaby(false);
                    }}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    {editing ? "收起" : "编辑"}
                  </button>
                  {isOwner && babies.length > 1 && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        if (!window.confirm(`确定删除「${baby.name}」的档案吗？该宝宝的所有记录也会一并删除，且无法恢复。`)) return;
                        run(async () => {
                          const res = await deleteBabyAction(baby.id);
                          if (res?.ok) setEditingBabyId(null);
                          return res ?? {};
                        });
                      }}
                      className="rounded-full border border-[#f3d5d1] bg-white px-3 py-1.5 text-xs font-medium text-[#c0564b] disabled:opacity-50"
                    >
                      删除
                    </button>
                  )}
                </div>

                {editing && (
                  <div className="mt-4 border-t border-line pt-4">
                    <BabyForm
                      key={baby.id}
                      mode="edit"
                      from="me"
                      baby={{
                        id: baby.id,
                        name: baby.name,
                        birthDate: baby.birthDate,
                        gender: baby.gender,
                        birthWeight: baby.birthWeight,
                        birthHeight: baby.birthHeight,
                      }}
                      onDone={() => setEditingBabyId(null)}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {addingBaby && (
            <div className="rounded-2xl border border-dashed border-primary/40 bg-primary-soft/30 p-4">
              <p className="mb-3 text-sm font-semibold text-ink">添加宝宝</p>
              <BabyForm
                mode="create"
                from="me"
                onDone={() => {
                  setAddingBaby(false);
                  router.refresh();
                }}
              />
            </div>
          )}
        </div>
      </section>

        </div>
        <div className="space-y-5">
      {/* 家庭与共享 */}
      <section className="rounded-[28px] border border-line/70 bg-white p-5 shadow-[0_2px_10px_rgba(75,58,49,0.03)]">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-semibold text-ink">我的家庭</h2>
          <span className="text-xs text-muted">{isOwner ? "家庭创建者" : "家庭成员"}</span>
        </div>
        <p className="text-sm text-muted">{family.name}</p>

        <div className="mt-4 rounded-2xl border border-dashed border-primary/40 bg-primary-soft/30 p-4">
          <p className="text-xs text-muted">家庭邀请码（家人凭此加入，共享全部记录）</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xl font-bold tracking-[0.2em] text-primary-dark">{family.inviteCode}</p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={copyInviteCode}
                className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                {copied ? "已复制" : "复制"}
              </button>
              {isOwner && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (!window.confirm("重置后旧邀请码立即失效，已加入的家人不受影响。确定重置吗？")) return;
                    run(() => regenerateInviteCodeAction());
                  }}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted disabled:opacity-50"
                >
                  重置
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-xs font-medium text-muted">家庭成员（{members.length}）</p>
          {members.map((m) => (
            <div key={m.userId} className="flex items-center justify-between rounded-2xl bg-cream/50 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-semibold text-primary-dark">
                  {m.name.slice(0, 1)}
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">
                    {m.name}
                    {m.userId === user.id && <span className="ml-1 text-xs font-normal text-muted">（我）</span>}
                  </p>
                  <p className="text-xs text-muted">{m.role === "OWNER" ? "创建者" : "成员"}</p>
                </div>
              </div>
              {isOwner && m.userId !== user.id && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (!window.confirm(`确定将「${m.name}」移出家庭吗？`)) return;
                    run(() => removeMemberAction(m.userId));
                  }}
                  className="text-xs font-medium text-[#c0564b] disabled:opacity-50"
                >
                  移出
                </button>
              )}
            </div>
          ))}
        </div>

        {!isOwner && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!window.confirm("确定退出这个家庭吗？退出后将看不到宝宝的记录。")) return;
              run(async () => {
                await leaveFamilyAction();
              });
            }}
            className="mt-4 w-full rounded-2xl border border-[#f3d5d1] py-3 text-sm font-medium text-[#c0564b] disabled:opacity-50"
          >
            退出家庭
          </button>
        )}
      </section>

      {/* 账号 */}
      <section className="rounded-[28px] border border-line/70 bg-white p-5 shadow-[0_2px_10px_rgba(75,58,49,0.03)]">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full rounded-2xl border border-line py-3.5 text-sm font-medium text-ink transition active:scale-[0.99]"
          >
            退出登录
          </button>
        </form>
      </section>

      <p className="pt-2 text-center text-xs text-muted">
        宝宝成长记 · 数据保存在家庭自己的设备中
      </p>
        </div>
      </div>
    </div>
  );
}
