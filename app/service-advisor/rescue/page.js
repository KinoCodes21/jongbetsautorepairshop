// Location: app/service-advisor/rescue/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorRescues from "@/components/AdvisorRescues";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Rescue Requests | Jongbet's Auto Repair Shop",
  description: "Roadside rescue requests for Jongbet's Auto Repair Shop.",
};

export default async function RescueRequestsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorRescues user={user} />
    </ThemeProvider>
  );
}
