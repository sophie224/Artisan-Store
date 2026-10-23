import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard from "@/app/components/auth-card";
import SignInForm from "@/app/components/signin-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function SignInPage() {
  if (await getCurrentUser()) {
    redirect("/account");
  }

  return (
    <AuthCard title="Welcome back" description="Sign in to your Artisan store account.">
      <SignInForm />
    </AuthCard>
  );
}
