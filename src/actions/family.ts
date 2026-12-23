"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { assertFamilyOwner } from "@/lib/access";
import { familySchema, joinFamilySchema } from "@/lib/validators";

export type FormState = { error?: string; ok?: boolean } | null;

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateInviteCode() {
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

async function uniqueInviteCode() {
  for (let i = 0; i < 5; i++) {
    const code = generateInviteCode();
    const exists = await prisma.family.findUnique({ where: { inviteCode: code } });
    if (!exists) return code;
  }
  return `${generateInviteCode()}${Date.now().toString(36).toUpperCase().slice(-4)}`;
}

export async function createFamilyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = familySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "输入有误" };
  }

  const existing = await prisma.familyMember.findFirst({ where: { userId: user.id } });
  if (existing) redirect("/onboarding");

  const inviteCode = await uniqueInviteCode();
  await prisma.family.create({
    data: {
      name: parsed.data.name,
      ownerId: user.id,
      inviteCode,
      members: { create: { userId: user.id, role: "OWNER" } },
    },
  });
  revalidatePath("/", "layout");
  redirect("/onboarding");
}

export async function joinFamilyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = joinFamilySchema.safeParse({ inviteCode: formData.get("inviteCode") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "输入有误" };
  }

  const family = await prisma.family.findUnique({
    where: { inviteCode: parsed.data.inviteCode },
    include: { babies: true },
  });
  if (!family) return { error: "邀请码不存在，请确认后重试" };

  const existing = await prisma.familyMember.findUnique({
    where: { familyId_userId: { familyId: family.id, userId: user.id } },
  });
  if (existing) {
    revalidatePath("/", "layout");
    redirect("/");
  }

  await prisma.familyMember.create({
    data: { familyId: family.id, userId: user.id, role: "MEMBER" },
  });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function regenerateInviteCodeAction(): Promise<FormState> {
  const user = await requireUser();
  const membership = await prisma.familyMember.findFirst({ where: { userId: user.id } });
  if (!membership) return { error: "尚未加入家庭" };
  await assertFamilyOwner(membership.familyId, user.id);

  const inviteCode = await uniqueInviteCode();
  await prisma.family.update({ where: { id: membership.familyId }, data: { inviteCode } });
  revalidatePath("/me");
  return { ok: true };
}

export async function removeMemberAction(memberUserId: string): Promise<FormState> {
  const user = await requireUser();
  const membership = await prisma.familyMember.findFirst({ where: { userId: user.id } });
  if (!membership) return { error: "尚未加入家庭" };
  await assertFamilyOwner(membership.familyId, user.id);
  if (memberUserId === user.id) return { error: "不能移除家庭创建者" };

  await prisma.familyMember.deleteMany({
    where: { familyId: membership.familyId, userId: memberUserId },
  });
  revalidatePath("/me");
  return { ok: true };
}

export async function leaveFamilyAction(): Promise<FormState> {
  const user = await requireUser();
  const membership = await prisma.familyMember.findFirst({ where: { userId: user.id } });
  if (!membership) return { error: "尚未加入家庭" };
  if (membership.role === "OWNER") {
    return { error: "家庭创建者不能退出家庭" };
  }
  await prisma.familyMember.delete({
    where: { familyId_userId: { familyId: membership.familyId, userId: user.id } },
  });
  revalidatePath("/", "layout");
  redirect("/onboarding");
}
