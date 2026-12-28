// Location: app/service-advisor/job-cards/view/page.js
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import AdvisorJobCardDetails from "@/components/AdvisorJobCardDetails";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Job Card | Jongbet's Auto Repair Shop",
  description: "Job cards for Jongbet's Auto Repair Shop.",
};

export default async function JobCardPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  // The address looks like /service-advisor/job-cards/view?id=JC-1001.
  const id = getJobId((await searchParams).id);
  if (!id) notFound();

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] print:block print:bg-none"
    >
      <AdvisorSidebar />
      <AdvisorJobCardDetails user={user} id={id} />
    </ThemeProvider>
  );
}

// "JC-1001" becomes 1001.
function getJobId(text) {
  return Number(String(text).match(/^JC-(\d+)$/i)?.[1]);
}
