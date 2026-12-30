"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionCookie, testAccounts } from "@/lib/auth";

export async function login(previousState, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // TODO: check the database instead of the test accounts.
  const account = testAccounts.find((testAccount) => testAccount.email === email.toLowerCase());
  if (!account || password !== account.password) {
    return { email, error: "Wrong email or password." };
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, account.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect(account.homePage);
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookie);
  redirect("/");
}
