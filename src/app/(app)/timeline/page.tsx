import AutoRefresh from "@/components/AutoRefresh";
import TimelineClient, { type TimelineItemView } from "@/components/TimelineClient";
import { requireAppContext } from "@/lib/auth";
import { getTimelineItems } from "@/lib/queries";

export default async function TimelinePage() {
  const ctx = await requireAppContext();
  const baby = ctx.baby!;
  const items = await getTimelineItems(baby.id);

  const views: TimelineItemView[] = items.map((item) => ({
    key: item.key,
    kind: item.kind,
    recordId: item.recordId,
    time: item.time.toISOString(),
    endTime: item.endTime ? item.endTime.toISOString() : null,
    title: item.title,
    detail: item.detail,
    note: item.note,
    userName: item.userName,
    canModify: ctx.role === "OWNER" || item.userId === ctx.user.id,
  }));

  return (
    <main className="mx-auto w-full max-w-4xl pb-4 lg:pb-12">
      <AutoRefresh />
      <header className="px-5 pb-4 pt-6 md:px-8 lg:px-10 lg:pt-8">
        <div className="flex items-baseline justify-between">
          <h1 className="text-2xl font-bold text-ink">时间线</h1>
          <span className="text-sm text-muted">{baby.name} · 共 {items.length} 条</span>
        </div>
      </header>
      <TimelineClient items={views} />
    </main>
  );
}
