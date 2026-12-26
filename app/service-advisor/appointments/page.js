import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorAppointments from "@/components/AdvisorAppointments";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { appointments } from "@/lib/appointments";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Appointments | Jongbet's Auto Repair Shop",
  description: "Service advisor appointments for Jongbet's Auto Repair Shop.",
};

export default async function AppointmentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorAppointments user={user} appointments={appointments} now={getNow()} />
    </ThemeProvider>
  );
}

// The date ("2026-12-24") and time ("15:00") in the Philippines, wherever the
// server runs.
function getNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}
