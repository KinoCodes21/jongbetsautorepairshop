// Location: app/customer/billing/page.js
import { Barlow_Condensed } from "next/font/google";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerBilling from "@/components/CustomerBilling";
import CustomerSidebar from "@/components/CustomerSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

// The narrow font of the totals and prices.
const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  weight: "600",
  subsets: ["latin"],
});

export const metadata = {
  title: "Billing | Jongbet's Auto Repair Shop",
  description: "See and pay the bill for your car's repair.",
};

export default async function BillingPage() {
  const user = await getCurrentCustomer();
  if (!user) redirect("/");

  const advisor = await getAdvisor();
  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className={`${barlow.variable} min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]`}
    >
      <CustomerSidebar user={user} />
      <CustomerBilling user={user} advisor={advisor} />
    </ThemeProvider>
  );
}
