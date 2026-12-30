// Location: app/customer/history/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerHistory from "@/components/CustomerHistory";
import CustomerSidebar from "@/components/CustomerSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

export const metadata = {
  title: "Service history | Jongbet's Auto Repair Shop",
  description: "See the past, current and upcoming services on your cars at Jongbet's Auto Repair Shop.",
};

export default async function HistoryPage() {
  const user = await getCurrentCustomer();
  if (!user) redirect("/");

  const advisor = await getAdvisor();
  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <CustomerSidebar user={user} />
      <CustomerHistory user={user} advisor={advisor} />
    </ThemeProvider>
  );
}
