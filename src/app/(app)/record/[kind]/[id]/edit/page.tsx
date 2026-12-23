import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import RecordForm, { type RecordFormInitial } from "@/components/RecordForm";
import { requireAppContext } from "@/lib/auth";
import { assertBabyAccess } from "@/lib/access";
import { prisma } from "@/lib/db";
import { toLocalInput } from "@/lib/format";
import { RECORD_KIND_LABEL, type RecordKind } from "@/lib/records";

const KINDS: RecordKind[] = ["breast", "bottle", "solid", "water", "diaper", "sleep", "growth"];

export default async function EditRecordPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const ctx = await requireAppContext();
  if (!ctx.baby) redirect("/onboarding");
  const { kind, id } = await params;
  if (!KINDS.includes(kind as RecordKind)) notFound();
  const recordKind = kind as RecordKind;

  let babyId = ctx.baby.id;
  let ownerId = "";
  let initial: RecordFormInitial = {};

  if (recordKind === "breast" || recordKind === "bottle" || recordKind === "solid" || recordKind === "water") {
    const r = await prisma.feedingRecord.findUnique({ where: { id } });
    if (!r) notFound();
    const map: Record<string, RecordKind> = {
      BREAST: "breast",
      BOTTLE: "bottle",
      SOLID: "solid",
      WATER: "water",
    };
    if (map[r.type] !== recordKind) notFound();
    babyId = r.babyId;
    ownerId = r.userId;
    initial = {
      time: toLocalInput(r.startedAt),
      side: r.side ?? undefined,
      milkKind: r.milkKind ?? undefined,
      durationMin: r.durationMin != null ? String(r.durationMin) : undefined,
      amountMl: r.amountMl != null ? String(r.amountMl) : undefined,
      foodName: r.foodName ?? undefined,
      note: r.note ?? undefined,
    };
  } else if (recordKind === "diaper") {
    const r = await prisma.diaperRecord.findUnique({ where: { id } });
    if (!r) notFound();
    babyId = r.babyId;
    ownerId = r.userId;
    initial = {
      time: toLocalInput(r.happenedAt),
      diaperKind: r.kind,
      amount: r.amount ?? undefined,
      color: r.color ?? undefined,
      texture: r.texture ?? undefined,
      note: r.note ?? undefined,
    };
  } else if (recordKind === "sleep") {
    const r = await prisma.sleepRecord.findUnique({ where: { id } });
    if (!r) notFound();
    babyId = r.babyId;
    ownerId = r.userId;
    initial = {
      time: toLocalInput(r.startAt),
      endTime: r.endAt ? toLocalInput(r.endAt) : "",
      isOngoingSleep: !r.endAt,
      note: r.note ?? undefined,
    };
  } else {
    const r = await prisma.growthRecord.findUnique({ where: { id } });
    if (!r) notFound();
    babyId = r.babyId;
    ownerId = r.userId;
    initial = {
      time: toLocalInput(r.measuredAt),
      weightKg: r.weightKg != null ? String(r.weightKg) : undefined,
      heightCm: r.heightCm != null ? String(r.heightCm) : undefined,
      headCm: r.headCm != null ? String(r.headCm) : undefined,
      note: r.note ?? undefined,
    };
  }

  const baby = await assertBabyAccess(babyId, ctx.user.id);
  if (ctx.role !== "OWNER" && ownerId !== ctx.user.id) redirect("/timeline");

  return (
    <main className="mx-auto w-full max-w-2xl">
      <header className="flex items-center gap-3 px-5 pb-2 pt-6 md:px-8 lg:px-10 lg:pt-8">
        <Link
          href="/timeline"
          aria-label="返回时间线"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink active:scale-95"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold text-ink">编辑{RECORD_KIND_LABEL[recordKind]}</h1>
        <span className="ml-auto text-sm text-muted">{baby.name}</span>
      </header>
      <RecordForm
        kind={recordKind}
        babyId={babyId}
        recordId={id}
        initial={initial}
        redirectAfter="/timeline"
      />
    </main>
  );
}
