'use server';

import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";
import { authenticate, createUser } from "@/lib/users";

export type AuthFormState =
  | {
      errors?: {
        name?: string;
        email?: string;
        password?: string[];
        confirmPassword?: string;
        form?: string;
      };
      values?: { name?: string; email?: string };
    }
  | undefined;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function passwordProblems(password: string) {
  const problems: string[] = [];
  if (password.length < 8) problems.push("Be at least 8 characters long");
  if (!/[a-zA-Z]/.test(password)) problems.push("Contain at least one letter");
  if (!/[0-9]/.test(password)) problems.push("Contain at least one number");
  if (password.length > 128) problems.push("Be at most 128 characters long");
  return problems;
}

export async function register(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = field(formData, "name").trim();
  const email = field(formData, "email").trim();
  const password = field(formData, "password");
  const confirmPassword = field(formData, "confirmPassword");

  const errors: NonNullable<AuthFormState>["errors"] = {};
  if (name.length < 2) errors.name = "Please enter your name (at least 2 characters).";
  if (name.length > 60) errors.name = "Name must be 60 characters or fewer.";
  if (!EMAIL_PATTERN.test(email)) errors.email = "Please enter a valid email address.";
  const problems = passwordProblems(password);
  if (problems.length > 0) errors.password = problems;
  if (password !== confirmPassword) errors.confirmPassword = "Passwords don't match.";

  if (Object.keys(errors).length > 0) {
    return { errors, values: { name, email } };
  }

  const result = await createUser({ name, email, password });
  if (!result.ok) {
    return {
      errors: { email: "An account with this email already exists. Try signing in instead." },
      values: { name, email },
    };
  }

  await createSession(result.user.id);
  redirect("/account");
}

export async function signIn(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = field(formData, "email").trim();
  const password = field(formData, "password");

  if (!email || !password) {
    return { errors: { form: "Please enter your email and password." }, values: { email } };
  }

  const user = await authenticate(email, password);
  if (!user) {
    return { errors: { form: "Email or password is incorrect." }, values: { email } };
  }

  await createSession(user.id);
  redirect("/account");
}

export async function signOut() {
  await deleteSession();
  redirect("/signin");
}
