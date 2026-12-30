// Location: app/customer/bookings/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CustomerBookings from "@/components/CustomerBookings";
import CustomerSidebar from "@/components/CustomerSidebar";
import { ThemeProvider } from "@/components/Theme";
import { appointments } from "@/lib/appointments";
import { getAdvisor, getCurrentCustomer } from "@/lib/auth";

export const metadata = {
  title: "My bookings | Jongbet's Auto Repair Shop",
  description: "Book, reschedule or cancel a service at Jongbet's Auto Repair Shop.",
};

export default async function BookingsPage() {
  const user = await getCurrentCustomer();
  if (!user) redirect("/");

  const advisor = await getAdvisor();
  const cookieStore = await cookies();
  // Only the date, time and status, so customers never get each other's details.
  const shopSlots = appointments.map(({ date, time, status }) => ({ date, time, status }));

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <CustomerSidebar user={user} />
      <CustomerBookings user={user} advisor={advisor} shopSlots={shopSlots} now={getNow()} />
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
