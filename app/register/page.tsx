import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard from "@/app/components/auth-card";
import RegisterForm from "@/app/components/register-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Create account",
};

export default async function RegisterPage() {
  if (await getCurrentUser()) {
    redirect("/account");
  }

  return (
    <AuthCard title="Create an account" description="Save your details and keep track of your orders.">
      <RegisterForm />
    </AuthCard>
  );
}
