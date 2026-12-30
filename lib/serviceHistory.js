import { useBookings } from "@/lib/bookings";
import { useCustomerBills } from "@/lib/customerBills";
import { getToday } from "@/lib/jobCards";
import { findPlate, formatVehicle, useVehicles } from "@/lib/vehicles";

export const historyStatuses = ["Completed", "In progress", "Upcoming"];

// Everything on the service history page. It saves nothing itself: finished and
// current services are the customer's job cards, and upcoming ones are their
// bookings. It is null while the page is still loading.
export function useServiceHistory(user) {
  const customer = `${user.firstName} ${user.lastName}`;
  const bills = useCustomerBills(user);
  const vehicles = useVehicles(customer, bills);
  const saved = useBookings();
  if (bills === null || vehicles === null || saved === null) return null;

  const today = getToday();
  const upcoming = saved.bookings.filter(
    // Once the car is checked in, its job card shows instead.
    ({ customer: name, date, status }) =>
      name === customer && date >= today && ["Pending", "Confirmed"].includes(status),
  );
  const services = [
    ...bills.map((bill) => fromBill(bill, vehicles)),
    ...upcoming.map((booking) => fromBooking(booking, vehicles)),
  ].toSorted((a, b) => b.date.localeCompare(a.date));

  return { bills, services, spentThisYear: getSpent(bills, today.slice(0, 4)) };
}

// "2025" or "2024-2025".
export function getYears(services) {
  const years = services.map(({ date }) => date.slice(0, 4)).toSorted();
  const [first, last] = [years[0], years.at(-1)];
  return first === last ? first : `${first}-${last}`;
}

function fromBill(bill, vehicles) {
  const { job } = bill;
  const isCompleted = job.status === "Completed";
  const [firstTask, ...otherTasks] = job.tasks;

  return {
    id: `job-${job.id}`,
    href: `/customer/billing?job=${job.id}`,
    name: firstTask?.name ?? job.serviceType,
    moreCount: otherTasks.length,
    status: isCompleted ? "Completed" : "In progress",
    date: (isCompleted && job.completionDate) || job.startDate || job.dateCreated,
    odometer: job.mileage,
    car: getCar(vehicles, `${job.vehicleMake} ${job.vehicleModel} · ${job.plate}`),
    price: getPrice(bill, isCompleted),
  };
}

function fromBooking(booking, vehicles) {
  return {
    id: `booking-${booking.id}`,
    href: "/customer/bookings",
    name: booking.service,
    moreCount: 0,
    status: "Upcoming",
    date: booking.date,
    time: formatTime(booking.time),
    odometer: booking.odometer,
    car: getCar(vehicles, booking.car),
  };
}

// The price and what it means, or null while the shop hasn't sent one. Like on
// the billing page, prices stay hidden while they are changing.
function getPrice({ approvalStatus, paymentStatus, total, paid, balance }, isCompleted) {
  if (approvalStatus === "Not sent") return paid > 0 ? { label: "Paid so far", amount: paid } : null;
  if (paymentStatus === "Paid") return { label: "Total paid", amount: paid };
  if (paid > 0) return { label: "Left to pay", amount: balance };
  return { label: isCompleted ? "To pay" : "Estimate", amount: total };
}

// Uses the name from My Vehicles, so one car isn't written in two ways.
function getCar(vehicles, text) {
  const vehicle = findPlate(vehicles, text.split("·").at(-1));
  return vehicle ? formatVehicle(vehicle) : text;
}

// Only money that was really paid, by the day it was paid in the Philippines.
function getSpent(bills, year) {
  const yearFormat = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "numeric" });
  return bills
    .flatMap(({ payments }) => payments)
    .filter(({ paidAt }) => yearFormat.format(new Date(paidAt)) === year)
    .reduce((sum, { amount }) => sum + amount, 0);
}

// "15:00" becomes "3:00 PM".
function formatTime(time) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}

// "44800" becomes "44,800 km".
export function formatOdometer(odometer) {
  return `${Number(odometer).toLocaleString("en-US")} km`;
}
