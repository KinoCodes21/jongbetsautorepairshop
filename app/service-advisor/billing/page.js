// Location: app/service-advisor/billing/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorBilling from "@/components/AdvisorBilling";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Estimates & Billing | Jongbet's Auto Repair Shop",
  description: "Estimates and payments for Jongbet's Auto Repair Shop.",
};

export default async function BillingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] print:block print:bg-none"
    >
      <AdvisorSidebar />
      <AdvisorBilling user={user} />
    </ThemeProvider>
  );
}
