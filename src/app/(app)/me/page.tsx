import MeClient from "@/components/MeClient";
import { requireAppContext } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateKey } from "@/lib/format";

export default async function MePage() {
  const ctx = await requireAppContext();
  const members = await prisma.familyMember.findMany({
    where: { familyId: ctx.family.id },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { joinedAt: "asc" },
  });

  return (
    <main>
      <MeClient
        user={{ id: ctx.user.id, name: ctx.user.name, email: ctx.user.email }}
        family={{ name: ctx.family.name, inviteCode: ctx.family.inviteCode }}
        role={ctx.role}
        currentBabyId={ctx.baby?.id ?? null}
        babies={ctx.babies.map((b) => ({
          id: b.id,
          name: b.name,
          birthDate: formatDateKey(b.birthDate),
          gender: b.gender,
          birthWeight: b.birthWeight,
          birthHeight: b.birthHeight,
        }))}
        members={members.map((m) => ({
          userId: m.userId,
          name: m.user.name,
          email: m.user.email,
          role: m.role,
          joinedAt: m.joinedAt.toISOString(),
        }))}
      />
    </main>
  );
}
