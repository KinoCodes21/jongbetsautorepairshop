import { cookies } from "next/headers";

// TEMPORARY test account, until the database is ready. Anyone can read this
// file on GitHub, so never put a real email or password here, and replace this
// whole file before the site goes live.
export const testAccount = {
  email: "advisor@jongbets.test",
  password: "advisor123",
  user: { firstName: "Jonathan", lastName: "S.", role: "Service Advisor" },
};

export const sessionCookie = "jongbets-test-session";

// Returns the logged in user, or null.
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const isLoggedIn = cookieStore.get(sessionCookie)?.value === "service-advisor";
  return isLoggedIn ? testAccount.user : null;
}
