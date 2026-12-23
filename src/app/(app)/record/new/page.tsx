import Link from "next/link";
import { redirect } from "next/navigation";
import RecordForm from "@/components/RecordForm";
import RecordIcon from "@/components/RecordIcon";
import { requireAppContext } from "@/lib/auth";
import { RECORD_KIND_LABEL, type RecordKind } from "@/lib/records";

const KINDS: RecordKind[] = ["breast", "bottle", "solid", "water", "diaper", "sleep", "growth"];

const DESCRIPTIONS: Record<RecordKind, string> = {
  breast: "直接哺乳 · 支持计时",
  bottle: "母乳 / 配方奶",
  solid: "米粉、果泥等",
  water: "喝水量",
  diaper: "小便 / 大便",
  sleep: "入睡与醒来",
  growth: "体重 / 身长 / 头围",
};

function BackLink() {
  return (
    <Link
      href="/home"
      aria-label="返回首页"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink active:scale-95"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <path d="m15 18-6-6 6-6" />
      </svg>
    </Link>
  );
}

export default async function NewRecordPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const ctx = await requireAppContext();
  if (!ctx.baby) redirect("/onboarding");
  const { type } = await searchParams;
  const kind = KINDS.includes(type as RecordKind) ? (type as RecordKind) : null;

  if (!kind) {
    return (
      <main className="mx-auto w-full max-w-5xl pb-28 lg:pb-12">
        <header className="flex items-center gap-3 px-5 pb-4 pt-6 md:px-8 lg:px-10 lg:pt-8">
          <BackLink />
          <h1 className="text-lg font-bold text-ink">添加记录</h1>
          <span className="ml-auto text-sm text-muted">{ctx.baby.name}</span>
        </header>
        <div className="grid grid-cols-2 gap-3 px-5 md:grid-cols-3 md:px-8 lg:grid-cols-4 lg:px-10">
          {KINDS.map((k) => (
            <Link
              key={k}
              href={`/record/new?type=${k}`}
              className="flex items-center gap-3 rounded-3xl border border-line/70 bg-white p-4 shadow-[0_2px_10px_rgba(75,58,49,0.03)] transition active:scale-[0.98]"
            >
              <RecordIcon kind={k} size="md" />
              <div>
                <p className="font-semibold text-ink">{RECORD_KIND_LABEL[k]}</p>
                <p className="mt-0.5 text-xs text-muted">{DESCRIPTIONS[k]}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl">
      <header className="flex items-center gap-3 px-5 pb-2 pt-6 md:px-8 lg:px-10 lg:pt-8">
        <BackLink />
        <h1 className="text-lg font-bold text-ink">记录{RECORD_KIND_LABEL[kind]}</h1>
        <span className="ml-auto text-sm text-muted">{ctx.baby.name}</span>
      </header>
      <RecordForm kind={kind} babyId={ctx.baby.id} redirectAfter="/timeline" />
    </main>
  );
}
