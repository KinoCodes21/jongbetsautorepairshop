import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorDashboard from "@/components/AdvisorDashboard";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Dashboard | Jongbet's Auto Repair Shop",
  description: "Service advisor dashboard for Jongbet's Auto Repair Shop.",
};

export default async function ServiceAdvisorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorDashboard user={user} today={getToday(new Date())} />
    </ThemeProvider>
  );
}

// Today's date and greeting in Philippine time, wherever the server runs.
function getToday(now) {
  const format = (options) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", ...options }).format(now);
  const hour = Number(format({ hour: "numeric", hourCycle: "h23" }));

  return {
    greeting: hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening",
    long: format({ weekday: "long", month: "long", day: "numeric", year: "numeric" }),
    short: format({ month: "short", day: "numeric", year: "numeric" }),
    month: format({ month: "long", year: "numeric" }),
    days: getWorkWeek(
      Number(format({ year: "numeric" })),
      Number(format({ month: "numeric" })),
      Number(format({ day: "numeric" })),
    ),
  };
}

// Monday to Saturday of this week. On a Sunday it shows the week ahead.
function getWorkWeek(year, month, date) {
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => ({
    day,
    date: new Date(Date.UTC(year, month - 1, date - weekday + 1 + index)).getUTCDate(),
    isToday: index + 1 === weekday,
  }));
}
