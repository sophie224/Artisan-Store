'use client';

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import FormField from "@/app/components/form-field";

export default function SignInForm() {
  const [state, action, pending] = useActionState(signIn, undefined);

  return (
    <form action={action} noValidate className="space-y-6">
      {state?.errors?.form && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.errors.form}
        </p>
      )}
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state?.values?.email}
      />
      <FormField label="Password" name="password" type="password" autoComplete="current-password" />

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-ink px-6 py-3 text-sm font-medium uppercase tracking-widest text-cream transition hover:bg-accent disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>

      <p className="text-center text-sm text-ink/70">
        New here?{" "}
        <Link href="/register" className="font-medium text-accent hover:text-accent-hover">
          Create an account
        </Link>
      </p>
    </form>
  );
}
