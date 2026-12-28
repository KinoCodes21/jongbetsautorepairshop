// Location: app/service-advisor/job-cards/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorJobCards from "@/components/AdvisorJobCards";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Job Cards | Jongbet's Auto Repair Shop",
  description: "Job cards for Jongbet's Auto Repair Shop.",
};

export default async function JobCardsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] print:block print:bg-none"
    >
      <AdvisorSidebar />
      <AdvisorJobCards user={user} />
    </ThemeProvider>
  );
}
