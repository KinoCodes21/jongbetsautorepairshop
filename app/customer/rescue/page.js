// Location: app/customer/rescue/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerRescue from "@/components/CustomerRescue";
import CustomerSidebar from "@/components/CustomerSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

export const metadata = {
  title: "Rescue | Jongbet's Auto Repair Shop",
  description: "Ask Jongbet's Auto Repair Shop to send a crew to your car.",
};

export default async function RescuePage() {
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
      <CustomerRescue user={user} advisor={advisor} />
    </ThemeProvider>
  );
}
