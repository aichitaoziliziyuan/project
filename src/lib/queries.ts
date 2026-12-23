import { prisma } from "./db";
import { addDays, formatDuration, minutesBetween, startOfDay } from "./format";
import {
  AMOUNT_LABEL,
  DIAPER_KIND_LABEL,
  MILK_KIND_LABEL,
  SIDE_LABEL,
  type TimelineItem,
} from "./records";

function growthDetail(r: { weightKg: number | null; heightCm: number | null; headCm: number | null }) {
  const parts: string[] = [];
  if (r.weightKg != null) parts.push(`体重 ${r.weightKg}kg`);
  if (r.heightCm != null) parts.push(`身长 ${r.heightCm}cm`);
  if (r.headCm != null) parts.push(`头围 ${r.headCm}cm`);
  return parts.join(" · ");
}

export async function getTimelineItems(babyId: string): Promise<TimelineItem[]> {
  const [feedings, diapers, sleeps, growths] = await Promise.all([
    prisma.feedingRecord.findMany({
      where: { babyId },
      orderBy: { startedAt: "desc" },
      take: 300,
      include: { user: { select: { name: true } } },
    }),
    prisma.diaperRecord.findMany({
      where: { babyId },
      orderBy: { happenedAt: "desc" },
      take: 300,
      include: { user: { select: { name: true } } },
    }),
    prisma.sleepRecord.findMany({
      where: { babyId },
      orderBy: { startAt: "desc" },
      take: 300,
      include: { user: { select: { name: true } } },
    }),
    prisma.growthRecord.findMany({
      where: { babyId },
      orderBy: { measuredAt: "desc" },
      take: 300,
      include: { user: { select: { name: true } } },
    }),
  ]);

  const items: TimelineItem[] = [];

  for (const r of feedings) {
    if (r.type === "BREAST") {
      items.push({
        key: `breast-${r.id}`,
        kind: "breast",
        recordId: r.id,
        time: r.startedAt,
        title: "亲喂",
        detail: `${SIDE_LABEL[r.side ?? ""] ?? ""} · ${r.durationMin ?? 0} 分钟`,
        note: r.note,
        userName: r.user.name,
        userId: r.userId,
      });
    } else if (r.type === "BOTTLE") {
      items.push({
        key: `bottle-${r.id}`,
        kind: "bottle",
        recordId: r.id,
        time: r.startedAt,
        title: "瓶喂",
        detail: `${MILK_KIND_LABEL[r.milkKind ?? ""] ?? ""} · ${r.amountMl ?? 0}ml`,
        note: r.note,
        userName: r.user.name,
        userId: r.userId,
      });
    } else if (r.type === "SOLID") {
      items.push({
        key: `solid-${r.id}`,
        kind: "solid",
        recordId: r.id,
        time: r.startedAt,
        title: "辅食",
        detail: r.foodName ?? "",
        note: r.note,
        userName: r.user.name,
        userId: r.userId,
      });
    } else if (r.type === "WATER") {
      items.push({
        key: `water-${r.id}`,
        kind: "water",
        recordId: r.id,
        time: r.startedAt,
        title: "饮水",
        detail: `${r.amountMl ?? 0}ml`,
        note: r.note,
        userName: r.user.name,
        userId: r.userId,
      });
    }
  }

  for (const r of diapers) {
    const detail = [
      r.amount ? `量${AMOUNT_LABEL[r.amount] ?? r.amount}` : "",
      r.color ?? "",
      r.texture ?? "",
    ]
      .filter(Boolean)
      .join(" · ");
    items.push({
      key: `diaper-${r.id}`,
      kind: "diaper",
      recordId: r.id,
      time: r.happenedAt,
      title: DIAPER_KIND_LABEL[r.kind] ?? r.kind,
      detail: detail || "排便",
      note: r.note,
      userName: r.user.name,
      userId: r.userId,
    });
  }

  for (const r of sleeps) {
    const ongoing = !r.endAt;
    items.push({
      key: `sleep-${r.id}`,
      kind: "sleep",
      recordId: r.id,
      time: r.startAt,
      endTime: r.endAt,
      title: ongoing ? "睡眠中" : "睡眠",
      detail: ongoing
        ? `已睡 ${formatDuration(minutesBetween(r.startAt, new Date()))}`
        : `时长 ${formatDuration(minutesBetween(r.startAt, r.endAt!))}`,
      note: r.note,
      userName: r.user.name,
      userId: r.userId,
    });
  }

  for (const r of growths) {
    items.push({
      key: `growth-${r.id}`,
      kind: "growth",
      recordId: r.id,
      time: r.measuredAt,
      title: "生长记录",
      detail: growthDetail(r),
      note: r.note,
      userName: r.user.name,
      userId: r.userId,
    });
  }

  items.sort((a, b) => b.time.getTime() - a.time.getTime());
  return items.slice(0, 300);
}

export type TodaySummary = {
  feedingCount: number;
  breastCount: number;
  breastMinutes: number;
  bottleCount: number;
  bottleMl: number;
  solidCount: number;
  waterCount: number;
  waterMl: number;
  peeCount: number;
  pooCount: number;
  sleepMinutes: number;
  ongoingSleep: { id: string; startAt: Date } | null;
  lastFeeding: { type: string; startedAt: Date; detail: string } | null;
  growthLatest: {
    measuredAt: Date;
    weightKg: number | null;
    heightCm: number | null;
    headCm: number | null;
  } | null;
};

export async function getTodaySummary(babyId: string): Promise<TodaySummary> {
  const start = startOfDay();
  const end = addDays(start, 1);
  const now = new Date();

  const [feedings, diapers, sleeps, lastFeeding, growthLatest] = await Promise.all([
    prisma.feedingRecord.findMany({
      where: { babyId, startedAt: { gte: start, lt: end } },
    }),
    prisma.diaperRecord.findMany({
      where: { babyId, happenedAt: { gte: start, lt: end } },
    }),
    prisma.sleepRecord.findMany({
      where: { babyId, startAt: { lt: end }, OR: [{ endAt: null }, { endAt: { gt: start } }] },
    }),
    prisma.feedingRecord.findFirst({
      where: { babyId, type: { in: ["BREAST", "BOTTLE", "SOLID"] } },
      orderBy: { startedAt: "desc" },
    }),
    prisma.growthRecord.findFirst({
      where: { babyId },
      orderBy: { measuredAt: "desc" },
    }),
  ]);

  const summary: TodaySummary = {
    feedingCount: feedings.length,
    breastCount: 0,
    breastMinutes: 0,
    bottleCount: 0,
    bottleMl: 0,
    solidCount: 0,
    waterCount: 0,
    waterMl: 0,
    peeCount: 0,
    pooCount: 0,
    sleepMinutes: 0,
    ongoingSleep: null,
    lastFeeding: null,
    growthLatest: growthLatest
      ? {
          measuredAt: growthLatest.measuredAt,
          weightKg: growthLatest.weightKg,
          heightCm: growthLatest.heightCm,
          headCm: growthLatest.headCm,
        }
      : null,
  };

  for (const r of feedings) {
    if (r.type === "BREAST") {
      summary.breastCount += 1;
      summary.breastMinutes += r.durationMin ?? 0;
    } else if (r.type === "BOTTLE") {
      summary.bottleCount += 1;
      summary.bottleMl += r.amountMl ?? 0;
    } else if (r.type === "SOLID") {
      summary.solidCount += 1;
    } else if (r.type === "WATER") {
      summary.waterCount += 1;
      summary.waterMl += r.amountMl ?? 0;
    }
  }

  for (const r of diapers) {
    if (r.kind === "PEE" || r.kind === "MIXED") summary.peeCount += 1;
    if (r.kind === "POO" || r.kind === "MIXED") summary.pooCount += 1;
  }

  for (const r of sleeps) {
    const s = r.startAt > start ? r.startAt : start;
    const e = r.endAt ? (r.endAt < end ? r.endAt : end) : now < end ? now : end;
    if (e > s) summary.sleepMinutes += minutesBetween(s, e);
    if (!r.endAt && (!summary.ongoingSleep || r.startAt > summary.ongoingSleep.startAt)) {
      summary.ongoingSleep = { id: r.id, startAt: r.startAt };
    }
  }

  if (lastFeeding) {
    let detail = "";
    if (lastFeeding.type === "BREAST") {
      detail = `${SIDE_LABEL[lastFeeding.side ?? ""] ?? ""} ${lastFeeding.durationMin ?? 0}分钟`;
    } else if (lastFeeding.type === "BOTTLE") {
      detail = `${MILK_KIND_LABEL[lastFeeding.milkKind ?? ""] ?? ""} ${lastFeeding.amountMl ?? 0}ml`;
    } else if (lastFeeding.type === "SOLID") {
      detail = lastFeeding.foodName ?? "辅食";
    }
    summary.lastFeeding = {
      type: lastFeeding.type,
      startedAt: lastFeeding.startedAt,
      detail: detail.trim(),
    };
  }

  return summary;
}
