// Location: app/service-advisor/job-cards/edit/page.js
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import AdvisorJobCardForm from "@/components/AdvisorJobCardForm";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Edit Job Card | Jongbet's Auto Repair Shop",
  description: "Job cards for Jongbet's Auto Repair Shop.",
};

export default async function EditJobCardPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  // The address looks like /service-advisor/job-cards/edit?id=JC-1001.
  const id = getJobId((await searchParams).id);
  if (!id) notFound();

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorJobCardForm user={user} editId={id} />
    </ThemeProvider>
  );
}

// "JC-1001" becomes 1001.
function getJobId(text) {
  return Number(String(text).match(/^JC-(\d+)$/i)?.[1]);
}
