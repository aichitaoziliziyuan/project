import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import SideNav from "@/components/SideNav";
import { requireAppContext } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireAppContext();
  if (!ctx.baby) redirect("/onboarding");

  return (
    <div className="min-h-screen bg-cream lg:bg-[#f6efe4]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1240px]">
        <SideNav babyName={ctx.baby.name} familyName={ctx.family.name} />
        <div className="relative flex min-h-screen w-full min-w-0 flex-1 flex-col bg-cream lg:border-x lg:border-line/60">
          {children}
          <BottomNav />
        </div>
      </div>
    </div>
  );
}
