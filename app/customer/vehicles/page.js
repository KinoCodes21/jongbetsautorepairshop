// Location: app/customer/vehicles/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerSidebar from "@/components/CustomerSidebar";
import CustomerVehicles from "@/components/CustomerVehicles";
import { ThemeProvider } from "@/components/Theme";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

export const metadata = {
  title: "My vehicles | Jongbet's Auto Repair Shop",
  description: "Add, edit or remove the cars you bring to Jongbet's Auto Repair Shop.",
};

export default async function VehiclesPage() {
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
      <CustomerVehicles user={user} advisor={advisor} />
    </ThemeProvider>
  );
}
