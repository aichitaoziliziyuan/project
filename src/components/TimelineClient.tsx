"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { deleteRecordAction } from "@/actions/records";
import { formatDateKey, formatDateLabel, formatTime } from "@/lib/format";
import {
  TIMELINE_FILTERS,
  type RecordKind,
  type TimelineFilter,
} from "@/lib/records";
import RecordIcon from "./RecordIcon";

export type TimelineItemView = {
  key: string;
  kind: RecordKind;
  recordId: string;
  time: string;
  endTime?: string | null;
  title: string;
  detail: string;
  note?: string | null;
  userName: string;
  canModify: boolean;
};

export default function TimelineClient({ items }: { items: TimelineItemView[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<TimelineFilter>("all");
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.kind === filter)),
    [items, filter]
  );

  const groups = useMemo(() => {
    const map = new Map<string, TimelineItemView[]>();
    for (const item of filtered) {
      const key = formatDateKey(new Date(item.time));
      const list = map.get(key);
      if (list) list.push(item);
      else map.set(key, [item]);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function remove(item: TimelineItemView) {
    if (pendingKey) return;
    if (!window.confirm(`确定删除这条${item.title}记录吗？`)) return;
    setPendingKey(item.key);
    startTransition(async () => {
      const res = await deleteRecordAction(item.kind, item.recordId);
      setPendingKey(null);
      if (!res.ok) {
        window.alert(res.error ?? "删除失败");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="px-5 pb-32 md:px-8 lg:px-10 lg:pb-4">
      <div className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8 lg:-mx-10 lg:px-10">
        {TIMELINE_FILTERS.map((f) => {
          const active = f.value === filter;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                active
                  ? "bg-primary font-semibold text-white shadow-sm shadow-primary/30"
                  : "border border-line bg-white text-muted"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {groups.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
              <path d="M7 3h10a2 2 0 0 1 2 2v16l-7-4-7 4V5a2 2 0 0 1 2-2Z" />
            </svg>
          </div>
          <p className="text-sm text-muted">还没有记录，点击下方加号开始记录吧</p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map(([day, list]) => (
            <section key={day}>
              <div className="mb-2 flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">{formatDateLabel(day)}</h2>
                <span className="text-xs text-muted">{list.length} 条</span>
              </div>
              <div className="grid gap-2.5 md:grid-cols-2">
                {list.map((item) => {
                  const start = new Date(item.time);
                  const timeText =
                    item.kind === "sleep"
                      ? `${formatTime(start)} - ${item.endTime ? formatTime(new Date(item.endTime)) : "现在"}`
                      : formatTime(start);
                  return (
                    <article
                      key={item.key}
                      className="flex gap-3 rounded-3xl border border-line/70 bg-white p-4 shadow-[0_2px_10px_rgba(75,58,49,0.03)]"
                    >
                      <RecordIcon kind={item.kind} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate font-semibold text-ink">
                            {item.title}
                            {item.detail && (
                              <span className="ml-2 text-sm font-normal text-muted">
                                {item.detail}
                              </span>
                            )}
                          </p>
                          <span className="shrink-0 text-xs tabular-nums text-muted">
                            {timeText}
                          </span>
                        </div>
                        {item.note && (
                          <p className="mt-1 break-words text-sm text-ink/70">{item.note}</p>
                        )}
                        <div className="mt-2 flex items-center justify-between text-xs text-muted">
                          <span>{item.userName} 记录</span>
                          {item.canModify && (
                            <div className="flex gap-4">
                              <Link
                                href={`/record/${item.kind}/${item.recordId}/edit`}
                                className="font-medium text-primary-dark"
                              >
                                编辑
                              </Link>
                              <button
                                type="button"
                                onClick={() => remove(item)}
                                disabled={pendingKey === item.key}
                                className="text-muted disabled:opacity-50"
                              >
                                {pendingKey === item.key ? "删除中" : "删除"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
