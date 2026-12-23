"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { assertBabyAccess, assertFamilyOwner } from "@/lib/access";
import { babySchema } from "@/lib/validators";
import type { FormState } from "./family";

async function currentFamily(userId: string) {
  const membership = await prisma.familyMember.findFirst({ where: { userId } });
  if (!membership) redirect("/onboarding");
  return membership;
}

function parseBabyForm(formData: FormData) {
  const weightRaw = String(formData.get("birthWeight") ?? "").trim();
  const heightRaw = String(formData.get("birthHeight") ?? "").trim();
  return babySchema.safeParse({
    name: formData.get("name"),
    birthDate: formData.get("birthDate"),
    gender: formData.get("gender") ?? "",
    birthWeight: weightRaw ? Number(weightRaw) : undefined,
    birthHeight: heightRaw ? Number(heightRaw) : undefined,
  });
}

export async function createBabyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const membership = await currentFamily(user.id);
  const parsed = parseBabyForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "输入有误" };
  }
  const { name, birthDate, gender, birthWeight, birthHeight } = parsed.data;

  const baby = await prisma.baby.create({
    data: {
      familyId: membership.familyId,
      name,
      birthDate: new Date(birthDate),
      gender: gender || null,
      birthWeight: birthWeight ?? null,
      birthHeight: birthHeight ?? null,
    },
  });

  const store = await cookies();
  store.set("currentBabyId", baby.id, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateBabyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const babyId = String(formData.get("babyId") ?? "");
  await assertBabyAccess(babyId, user.id);

  const parsed = parseBabyForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "输入有误" };
  }
  const { name, birthDate, gender, birthWeight, birthHeight } = parsed.data;

  await prisma.baby.update({
    where: { id: babyId },
    data: {
      name,
      birthDate: new Date(birthDate),
      gender: gender || null,
      birthWeight: birthWeight ?? null,
      birthHeight: birthHeight ?? null,
    },
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteBabyAction(babyId: string): Promise<FormState> {
  const user = await requireUser();
  const baby = await assertBabyAccess(babyId, user.id);
  await assertFamilyOwner(baby.familyId, user.id);

  await prisma.baby.delete({ where: { id: babyId } });

  const store = await cookies();
  if (store.get("currentBabyId")?.value === babyId) {
    store.delete("currentBabyId");
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setCurrentBabyAction(babyId: string): Promise<FormState> {
  const user = await requireUser();
  await assertBabyAccess(babyId, user.id);
  const store = await cookies();
  store.set("currentBabyId", babyId, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
  return { ok: true };
}
