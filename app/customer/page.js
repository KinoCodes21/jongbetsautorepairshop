// Location: app/customer/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerHome from "@/components/CustomerHome";
import CustomerSidebar from "@/components/CustomerSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

export const metadata = {
  title: "Home | Jongbet's Auto Repair Shop",
  description: "Follow your car's repair at Jongbet's Auto Repair Shop.",
};

export default async function CustomerPage() {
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
      <CustomerHome user={user} advisor={advisor} />
    </ThemeProvider>
  );
}
