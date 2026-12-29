import { cookies } from "next/headers";

// TEMPORARY test accounts, until the database is ready. Anyone can read this
// file on GitHub, so never put a real email or password here, and replace this
// whole file before the site goes live.
export const testAccounts = [
  {
    id: "service-advisor",
    email: "advisor@jongbets.test",
    password: "advisor123",
    homePage: "/service-advisor",
    user: { firstName: "Jonathan", lastName: "S.", role: "Service Advisor" },
  },
  {
    id: "customer",
    email: "customer@jongbets.test",
    password: "customer123",
    homePage: "/customer",
    // The customer sees the job cards made out to this full name.
    user: { firstName: "Maria", lastName: "Santos", role: "Customer" },
  },
];

export const sessionCookie = "jongbets-test-session";

// Returns the logged in service advisor, or null.
export async function getCurrentUser() {
  return getLoggedIn("service-advisor");
}

// Returns the logged in customer, or null.
export async function getCurrentCustomer() {
  return getLoggedIn("customer");
}

// The service advisor that customers chat with.
export async function getAdvisor() {
  return testAccounts.find(({ id }) => id === "service-advisor").user;
}

async function getLoggedIn(accountId) {
  const cookieStore = await cookies();
  if (cookieStore.get(sessionCookie)?.value !== accountId) return null;
  return testAccounts.find(({ id }) => id === accountId).user;
}
