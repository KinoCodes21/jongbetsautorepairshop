// Location: app/customer/rescue/track/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerRescueTracking from "@/components/CustomerRescueTracking";
import CustomerSidebar from "@/components/CustomerSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

export const metadata = {
  title: "Track rescue team | Jongbet's Auto Repair Shop",
  description: "Follow your rescue request at Jongbet's Auto Repair Shop.",
};

export default async function TrackRescuePage() {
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
      <CustomerRescueTracking user={user} advisor={advisor} />
    </ThemeProvider>
  );
}
