import { redirect } from "next/navigation";
import { getContext } from "@/lib/auth";

export default async function RootPage() {
  const ctx = await getContext();
  if (!ctx) redirect("/login");
  if (!ctx.family) redirect("/onboarding");
  if (!ctx.baby) redirect("/onboarding");
  redirect("/home");
}
