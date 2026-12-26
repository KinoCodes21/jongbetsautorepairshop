import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import AdvisorWalkIn from "@/components/AdvisorWalkIn";
import { ThemeProvider } from "@/components/Theme";
import { appointments } from "@/lib/appointments";
import { getCurrentUser } from "@/lib/auth";
import { registeredVehicles } from "@/lib/walkIn";

export const metadata = {
  title: "Walk In | Jongbet's Auto Repair Shop",
  description: "Walk-in booking for Jongbet's Auto Repair Shop.",
};

export default async function WalkInPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorWalkIn
        user={user}
        today={getToday()}
        appointments={appointments}
        registeredVehicles={registeredVehicles}
      />
    </ThemeProvider>
  );
}

// Today's date in the Philippines ("2026-12-24"), wherever the server runs.
// The "en-CA" format is year-month-day.
function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
