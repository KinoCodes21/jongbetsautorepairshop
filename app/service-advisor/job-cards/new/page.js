// Location: app/service-advisor/job-cards/new/page.js
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdvisorJobCardForm from "@/components/AdvisorJobCardForm";
import AdvisorSidebar from "@/components/AdvisorSidebar";
import { ThemeProvider } from "@/components/Theme";
import { getCurrentUser } from "@/lib/auth";
import { customers } from "@/lib/customers";
import { registeredVehicles } from "@/lib/walkIn";

export const metadata = {
  title: "New Job Card | Jongbet's Auto Repair Shop",
  description: "Job cards for Jongbet's Auto Repair Shop.",
};

export default async function NewJobCardPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  // The Customers page links here with ?plate=ABC 1234.
  const { plate } = await searchParams;

  const cookieStore = await cookies();

  return (
    <ThemeProvider
      initialTheme={cookieStore.get("jongbets-theme")?.value}
      className="min-h-svh bg-linear-to-br from-page-from to-page-to lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <AdvisorSidebar />
      <AdvisorJobCardForm
        user={user}
        registeredVehicles={getRegisteredVehicles()}
        initialPlate={typeof plate === "string" ? plate : undefined}
      />
    </ThemeProvider>
  );
}

// The cars from the customers list and the walk-in list, in the form's shape.
function getRegisteredVehicles() {
  return [
    ...customers.map(({ name, phone, vehicle, plate }) => ({
      customerName: name,
      contactNumber: phone.replace(/\D/g, "").slice(-10),
      ...splitVehicle(vehicle),
      plate,
    })),
    ...registeredVehicles.map(({ firstName, lastName, phone, vehicle, plate }) => ({
      customerName: `${firstName} ${lastName}`,
      contactNumber: phone.replace(/\D/g, "").slice(-10),
      ...splitVehicle(vehicle),
      plate,
    })),
  ];
}

// "Mitsubishi L300 2017" becomes make "Mitsubishi" and model "L300 2017".
function splitVehicle(vehicle) {
  const [vehicleMake, ...rest] = vehicle.split(" ");
  return { vehicleMake, vehicleModel: rest.join(" ") };
}
