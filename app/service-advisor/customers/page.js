import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorCustomers from "@/components/AdvisorCustomers";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";
import { customers } from "@/lib/customers";

export const metadata = {
  title: "Customers | Jongbet's Auto Repair Shop",
  description: "Customer records for Jongbet's Auto Repair Shop.",
};

export default async function CustomersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorCustomers user={user} customers={customers} />
    </ThemeProvider>
  );
}
