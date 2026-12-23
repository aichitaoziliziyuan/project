import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getContext } from "@/lib/auth";

export default async function RegisterPage() {
  const ctx = await getContext();
  if (ctx) redirect(ctx.family ? "/" : "/onboarding");

  return (
    <>
      <h2 className="mb-5 text-lg font-semibold text-ink">创建账号</h2>
      <AuthForm mode="register" />
    </>
  );
}
