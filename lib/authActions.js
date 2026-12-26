"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionCookie, testAccount } from "@/lib/auth";

export async function login(previousState, formData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // TODO: check the database instead of the test account.
  if (email.toLowerCase() !== testAccount.email || password !== testAccount.password) {
    return { email, error: "Wrong email or password." };
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, "service-advisor", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/service-advisor");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookie);
  redirect("/");
}
