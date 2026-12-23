import { redirect } from "next/navigation";
import OnboardingClient from "@/components/OnboardingClient";
import { getContext } from "@/lib/auth";

export default async function OnboardingPage() {
  const ctx = await getContext();
  if (!ctx) redirect("/login");
  if (ctx.family && ctx.baby) redirect("/home");

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto flex min-h-screen w-full max-w-[520px] flex-col px-6 pb-12 pt-14 lg:justify-center lg:pt-0">
        <OnboardingClient step={ctx.family ? "baby" : "family"} userName={ctx.user.name} />
      </div>
    </div>
  );
}
