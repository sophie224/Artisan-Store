'use client';

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import FormField from "@/app/components/form-field";

export default function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);

  return (
    <form action={action} noValidate className="space-y-6">
      <FormField
        label="Name"
        name="name"
        autoComplete="name"
        defaultValue={state?.values?.name}
        error={state?.errors?.name}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state?.values?.email}
        error={state?.errors?.email}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={state?.errors?.password}
      />
      <FormField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={state?.errors?.confirmPassword}
      />
      <p className="text-xs text-ink/60">At least 8 characters, with a letter and a number.</p>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-ink px-6 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-ink/70">
        Already have an account?{" "}
        <Link href="/signin" className="font-medium text-accent hover:text-accent-hover">
          Sign in
        </Link>
      </p>
    </form>
  );
}
