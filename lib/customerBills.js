import { getBill, useBillingRecords } from "@/lib/billing";
import { isSameName } from "@/lib/customerHome";
import { useJobCards } from "@/lib/jobCards";

// The ways to pay on the billing page. Edit these to change what it shows.
export const onlinePaymentMethods = ["GCash", "Maya", "Credit card"];

// The customer's job cards with their bills, newest first. It is null while the
// page is still loading.
export function useCustomerBills(user) {
  const jobCards = useJobCards();
  const records = useBillingRecords();
  if (jobCards === null) return null;

  const fullName = `${user.firstName} ${user.lastName}`;
  return jobCards
    .filter((job) => job.status !== "Cancelled" && isSameName(job.customerName, fullName))
    .map((job) => getBill(job, records[job.id]));
}

// What the bell in the top bar shows. The page adds what each one opens.
export function getNotifications(bills) {
  return bills
    .filter(({ approvalStatus }) => approvalStatus === "Waiting")
    .map(({ job }) => ({
      id: job.id,
      text: `The estimate for ${job.plate} needs your approval`,
    }));
}

// "₱1,700", with centavos only when there are some.
export function formatPesos(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
}
