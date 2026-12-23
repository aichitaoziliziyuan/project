import Link from "next/link";
import AutoRefresh from "@/components/AutoRefresh";
import BabySwitcher from "@/components/BabySwitcher";
import ElapsedSince from "@/components/ElapsedSince";
import EndSleepButton from "@/components/EndSleepButton";
import RecordIcon from "@/components/RecordIcon";
import { requireAppContext } from "@/lib/auth";
import { calcAgeText, formatDateLabel, formatDateKey, formatDuration, formatTime } from "@/lib/format";
import { getTimelineItems, getTodaySummary } from "@/lib/queries";
import type { RecordKind } from "@/lib/records";

const QUICK_ITEMS: { kind: RecordKind; label: string }[] = [
  { kind: "breast", label: "亲喂" },
  { kind: "bottle", label: "瓶喂" },
  { kind: "solid", label: "辅食" },
  { kind: "water", label: "饮水" },
  { kind: "diaper", label: "排便" },
  { kind: "sleep", label: "睡眠" },
  { kind: "growth", label: "生长" },
];

const FEEDING_LABEL: Record<string, string> = {
  BREAST: "亲喂",
  BOTTLE: "瓶喂",
  SOLID: "辅食",
};

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "夜深了";
  if (h < 11) return "早上好";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  return "晚上好";
}

function SummaryCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: string;
}) {
  return (
    <div className="rounded-3xl border border-line/70 bg-white p-4 shadow-[0_2px_10px_rgba(75,58,49,0.03)]">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${tone}`} />
        <p className="text-xs text-muted">{label}</p>
      </div>
      <p className="mt-2 text-xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{sub}</p>
    </div>
  );
}

export default async function HomePage() {
  const ctx = await requireAppContext();
  const baby = ctx.baby!;
  const [summary, recent] = await Promise.all([
    getTodaySummary(baby.id),
    getTimelineItems(baby.id),
  ]);
  const recentItems = recent.slice(0, 5);

  return (
    <main className="mx-auto w-full max-w-[1100px] pb-28 lg:px-10 lg:pb-12">
      <AutoRefresh />

      <header className="px-5 pb-4 pt-6 md:px-8 lg:px-0 lg:pt-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">
              {greeting()}，{ctx.user.name}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <h1 className="text-2xl font-bold text-ink lg:text-3xl">{baby.name}</h1>
              <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-medium text-[#a07b2f]">
                {calcAgeText(baby.birthDate)}
              </span>
            </div>
          </div>
          <BabySwitcher
            babies={ctx.babies.map((b) => ({ id: b.id, name: b.name }))}
            currentId={baby.id}
          />
        </div>
      </header>

      <div className="grid gap-6 px-5 md:px-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-0">
        <div className="space-y-5">
          <section>
            <div className="rounded-[28px] bg-gradient-to-br from-primary to-[#f3a986] p-5 text-white shadow-lg shadow-primary/20 md:p-6">
              <p className="text-sm text-white/85">距上次喂养</p>
              {summary.lastFeeding ? (
                <>
                  <p className="mt-1 text-3xl font-bold tabular-nums md:text-4xl">
                    <ElapsedSince since={summary.lastFeeding.startedAt.toISOString()} />
                  </p>
                  <p className="mt-2 text-sm text-white/90">
                    {formatTime(new Date(summary.lastFeeding.startedAt))} ·{" "}
                    {FEEDING_LABEL[summary.lastFeeding.type] ?? "喂养"}
                    {summary.lastFeeding.detail ? ` · ${summary.lastFeeding.detail}` : ""}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-2xl font-semibold">还没有喂养记录</p>
              )}
            </div>
          </section>

          {summary.ongoingSleep && (
            <section>
              <div className="flex items-center justify-between rounded-3xl border border-[#e4dcef] bg-[#f4effa] px-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-[#6f5c93]">宝宝正在睡觉</p>
                  <p className="mt-0.5 text-sm text-[#8a7aa8]">
                    <ElapsedSince since={summary.ongoingSleep.startAt.toISOString()} prefix="已睡 " />
                  </p>
                </div>
                <EndSleepButton recordId={summary.ongoingSleep.id} />
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-3 text-base font-semibold text-ink">今日汇总</h2>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <SummaryCard
                label="今日喂养"
                value={`${summary.feedingCount} 次`}
                sub={`亲喂 ${summary.breastCount} · 瓶喂 ${summary.bottleCount} · 辅食 ${summary.solidCount}`}
                tone="bg-primary"
              />
              <SummaryCard
                label="瓶喂奶量"
                value={`${summary.bottleMl} ml`}
                sub={`亲喂共 ${formatDuration(summary.breastMinutes)}`}
                tone="bg-[#e6b95c]"
              />
              <SummaryCard
                label="睡眠时长"
                value={formatDuration(summary.sleepMinutes)}
                sub="今日累计睡眠"
                tone="bg-[#a493c4]"
              />
              <SummaryCard
                label="排便情况"
                value={`小便 ${summary.peeCount} · 大便 ${summary.pooCount}`}
                sub={`饮水 ${summary.waterMl} ml（${summary.waterCount} 次）`}
                tone="bg-[#c9a678]"
              />
            </div>
            {summary.growthLatest && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-line/70 bg-white px-4 py-3 text-xs text-muted">
                <span className="font-medium text-ink">最近生长</span>
                {summary.growthLatest.weightKg != null && (
                  <span>体重 {summary.growthLatest.weightKg}kg</span>
                )}
                {summary.growthLatest.heightCm != null && (
                  <span>身长 {summary.growthLatest.heightCm}cm</span>
                )}
                {summary.growthLatest.headCm != null && (
                  <span>头围 {summary.growthLatest.headCm}cm</span>
                )}
                <span className="ml-auto">{formatDateKey(new Date(summary.growthLatest.measuredAt))}</span>
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold text-ink">快速记录</h2>
            <div className="grid grid-cols-4 gap-x-3 gap-y-4 rounded-[28px] border border-line/70 bg-white p-4 shadow-[0_2px_10px_rgba(75,58,49,0.03)] sm:grid-cols-7 lg:grid-cols-4 xl:grid-cols-7">
              {QUICK_ITEMS.map((item) => (
                <Link
                  key={item.kind}
                  href={`/record/new?type=${item.kind}`}
                  className="flex flex-col items-center gap-1.5 rounded-2xl py-1 text-xs font-medium text-ink transition active:scale-95"
                >
                  <RecordIcon kind={item.kind} size="md" />
                  {item.label}
                </Link>
              ))}
            </div>
          </section>
        </div>

        <section className="lg:sticky lg:top-8">
          <div className="rounded-[28px] border border-line/70 bg-white p-5 shadow-[0_2px_10px_rgba(75,58,49,0.03)]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">最近记录</h2>
              <Link href="/timeline" className="text-sm font-medium text-primary-dark">
                查看全部
              </Link>
            </div>
            {recentItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-cream/40 px-4 py-8 text-center text-sm text-muted">
                还没有记录，点击上方图标开始第一条记录吧
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 rounded-2xl border border-line/60 bg-cream/30 px-3.5 py-3"
                  >
                    <RecordIcon kind={item.kind} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.title}
                        {item.detail && (
                          <span className="ml-2 font-normal text-muted">{item.detail}</span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDateLabel(formatDateKey(new Date(item.time)))}{" "}
                        {formatTime(new Date(item.time))}
                        {" · "}
                        {item.userName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
