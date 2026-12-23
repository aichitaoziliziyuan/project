"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { assertBabyAccess } from "@/lib/access";
import {
  diaperRecordSchema,
  feedingRecordSchema,
  growthRecordSchema,
  sleepRecordSchema,
} from "@/lib/validators";
import type { RecordKind } from "@/lib/records";

export type ActionResult = { ok: boolean; error?: string };

function fail(error: unknown): ActionResult {
  return { ok: false, error: error instanceof Error ? error.message : "操作失败，请重试" };
}

function revalidateAll() {
  revalidatePath("/home");
  revalidatePath("/timeline");
  revalidatePath("/me");
}

async function canModifyRecord(userId: string, recordUserId: string) {
  if (recordUserId === userId) return true;
  const membership = await prisma.familyMember.findFirst({ where: { userId } });
  return membership?.role === "OWNER";
}

export async function saveRecordAction(
  kind: RecordKind,
  raw: unknown,
  recordId?: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();

    if (kind === "breast" || kind === "bottle" || kind === "solid" || kind === "water") {
      const parsed = feedingRecordSchema.safeParse(raw);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "输入有误" };
      }
      const d = parsed.data;
      await assertBabyAccess(d.babyId, user.id);

      if (recordId) {
        const existing = await prisma.feedingRecord.findUnique({ where: { id: recordId } });
        if (!existing) return { ok: false, error: "记录不存在" };
        await assertBabyAccess(existing.babyId, user.id);
        if (!(await canModifyRecord(user.id, existing.userId))) {
          return { ok: false, error: "只能修改自己录入的记录" };
        }
        await prisma.feedingRecord.update({
          where: { id: recordId },
          data: {
            babyId: d.babyId,
            type: d.type,
            startedAt: new Date(d.startedAt),
            side: d.type === "BREAST" ? d.side : null,
            durationMin: d.type === "BREAST" ? d.durationMin : null,
            milkKind: d.type === "BOTTLE" ? d.milkKind : null,
            amountMl:
              d.type === "BOTTLE" || d.type === "WATER" ? d.amountMl : null,
            foodName: d.type === "SOLID" ? d.foodName : null,
            note: d.note || null,
          },
        });
      } else {
        await prisma.feedingRecord.create({
          data: {
            babyId: d.babyId,
            userId: user.id,
            type: d.type,
            startedAt: new Date(d.startedAt),
            side: d.type === "BREAST" ? d.side : null,
            durationMin: d.type === "BREAST" ? d.durationMin : null,
            milkKind: d.type === "BOTTLE" ? d.milkKind : null,
            amountMl:
              d.type === "BOTTLE" || d.type === "WATER" ? d.amountMl : null,
            foodName: d.type === "SOLID" ? d.foodName : null,
            note: d.note || null,
          },
        });
      }
    } else if (kind === "diaper") {
      const parsed = diaperRecordSchema.safeParse(raw);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "输入有误" };
      }
      const d = parsed.data;
      await assertBabyAccess(d.babyId, user.id);
      const data = {
        babyId: d.babyId,
        happenedAt: new Date(d.happenedAt),
        kind: d.kind,
        amount: d.amount ?? null,
        color: d.color || null,
        texture: d.texture || null,
        note: d.note || null,
      };

      if (recordId) {
        const existing = await prisma.diaperRecord.findUnique({ where: { id: recordId } });
        if (!existing) return { ok: false, error: "记录不存在" };
        await assertBabyAccess(existing.babyId, user.id);
        if (!(await canModifyRecord(user.id, existing.userId))) {
          return { ok: false, error: "只能修改自己录入的记录" };
        }
        await prisma.diaperRecord.update({ where: { id: recordId }, data });
      } else {
        await prisma.diaperRecord.create({ data: { ...data, userId: user.id } });
      }
    } else if (kind === "sleep") {
      const parsed = sleepRecordSchema.safeParse(raw);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "输入有误" };
      }
      const d = parsed.data;
      await assertBabyAccess(d.babyId, user.id);
      const startAt = new Date(d.startAt);
      const endAt = d.endAt ? new Date(d.endAt) : null;
      if (endAt && endAt.getTime() <= startAt.getTime()) {
        return { ok: false, error: "醒来时间需要晚于入睡时间" };
      }
      const data = {
        babyId: d.babyId,
        startAt,
        endAt,
        note: d.note || null,
      };

      if (recordId) {
        const existing = await prisma.sleepRecord.findUnique({ where: { id: recordId } });
        if (!existing) return { ok: false, error: "记录不存在" };
        await assertBabyAccess(existing.babyId, user.id);
        if (!(await canModifyRecord(user.id, existing.userId))) {
          return { ok: false, error: "只能修改自己录入的记录" };
        }
        await prisma.sleepRecord.update({ where: { id: recordId }, data });
      } else {
        await prisma.sleepRecord.create({ data: { ...data, userId: user.id } });
      }
    } else if (kind === "growth") {
      const parsed = growthRecordSchema.safeParse(raw);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "输入有误" };
      }
      const d = parsed.data;
      if (d.weightKg == null && d.heightCm == null && d.headCm == null) {
        return { ok: false, error: "请至少填写体重、身长、头围中的一项" };
      }
      await assertBabyAccess(d.babyId, user.id);
      const data = {
        babyId: d.babyId,
        measuredAt: new Date(d.measuredAt),
        weightKg: d.weightKg ?? null,
        heightCm: d.heightCm ?? null,
        headCm: d.headCm ?? null,
        note: d.note || null,
      };

      if (recordId) {
        const existing = await prisma.growthRecord.findUnique({ where: { id: recordId } });
        if (!existing) return { ok: false, error: "记录不存在" };
        await assertBabyAccess(existing.babyId, user.id);
        if (!(await canModifyRecord(user.id, existing.userId))) {
          return { ok: false, error: "只能修改自己录入的记录" };
        }
        await prisma.growthRecord.update({ where: { id: recordId }, data });
      } else {
        await prisma.growthRecord.create({ data: { ...data, userId: user.id } });
      }
    } else {
      return { ok: false, error: "不支持的记录类型" };
    }

    revalidateAll();
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteRecordAction(kind: RecordKind, recordId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();

    let ownerId = "";
    let babyId = "";
    if (kind === "breast" || kind === "bottle" || kind === "solid" || kind === "water") {
      const r = await prisma.feedingRecord.findUnique({ where: { id: recordId } });
      if (!r) return { ok: false, error: "记录不存在" };
      ownerId = r.userId;
      babyId = r.babyId;
    } else if (kind === "diaper") {
      const r = await prisma.diaperRecord.findUnique({ where: { id: recordId } });
      if (!r) return { ok: false, error: "记录不存在" };
      ownerId = r.userId;
      babyId = r.babyId;
    } else if (kind === "sleep") {
      const r = await prisma.sleepRecord.findUnique({ where: { id: recordId } });
      if (!r) return { ok: false, error: "记录不存在" };
      ownerId = r.userId;
      babyId = r.babyId;
    } else if (kind === "growth") {
      const r = await prisma.growthRecord.findUnique({ where: { id: recordId } });
      if (!r) return { ok: false, error: "记录不存在" };
      ownerId = r.userId;
      babyId = r.babyId;
    } else {
      return { ok: false, error: "不支持的记录类型" };
    }

    await assertBabyAccess(babyId, user.id);
    if (!(await canModifyRecord(user.id, ownerId))) {
      return { ok: false, error: "只能删除自己录入的记录" };
    }

    if (kind === "breast" || kind === "bottle" || kind === "solid" || kind === "water") {
      await prisma.feedingRecord.delete({ where: { id: recordId } });
    } else if (kind === "diaper") {
      await prisma.diaperRecord.delete({ where: { id: recordId } });
    } else if (kind === "sleep") {
      await prisma.sleepRecord.delete({ where: { id: recordId } });
    } else {
      await prisma.growthRecord.delete({ where: { id: recordId } });
    }

    revalidateAll();
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function endSleepAction(recordId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const record = await prisma.sleepRecord.findUnique({ where: { id: recordId } });
    if (!record) return { ok: false, error: "记录不存在" };
    await assertBabyAccess(record.babyId, user.id);
    if (record.endAt) return { ok: true };

    const now = new Date();
    const endAt =
      now.getTime() > record.startAt.getTime()
        ? now
        : new Date(record.startAt.getTime() + 60 * 1000);
    await prisma.sleepRecord.update({ where: { id: recordId }, data: { endAt } });
    revalidateAll();
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}
