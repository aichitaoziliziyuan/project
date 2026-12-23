import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getContext } from "@/lib/auth";

export default async function LoginPage() {
  const ctx = await getContext();
  if (ctx) redirect(ctx.family ? "/" : "/onboarding");

  return (
    <>
      <h2 className="mb-5 text-lg font-semibold text-ink">欢迎回来</h2>
      <AuthForm mode="login" />
    </>
  );
}
