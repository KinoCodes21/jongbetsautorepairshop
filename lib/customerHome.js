import { formatDate } from "@/lib/jobCards";

// Shown on the "Jongbet's shop" card. Fill these in, then the card shows them
// and its arrow opens the address in Google Maps.
export const shop = { address: "", openingHours: "" };

// Empty until the database is ready. The home page expects it to look like this:
// { date: "2026-12-24", service: "Brake check", note: "After-repair follow-up" }
export const nextVisit = null;

// The parts drawn on the car, and the words in a task's name that light them up.
// Each label sits at a point of the drawing, in percent from
// the edges. width keeps a long name from covering the next label.
const carParts = [
  { id: "battery", words: /batter/i, left: 43.3, bottom: 79.3 },
  { id: "radiator", words: /radiator|coolant/i, left: 2.5, bottom: 80.3, width: 21 },
  { id: "frontBrakes", words: /brake/i, except: /rear|back|fluid/i, left: 8, top: 74.7 },
  { id: "rearShocks", words: /shock|strut|suspension/i, except: /front/i, left: 73.7, top: 77.7 },
  { id: "engine", words: /engine|\boil\b|spark plug|tune.?up/i, left: 25.2, bottom: 82.6, width: 17 },
];

const headlines = {
  Pending: "your car is checked in",
  "In Progress": "your car is being repaired",
  "Waiting for Parts": "your car is waiting for parts",
  "For Inspection": "your car is being inspected",
  Completed: "your car is ready for pickup",
};

export function getHeadline(bill) {
  if (!bill) return "welcome to Jongbet’s";
  return isFinished(bill) ? "your car is all done" : headlines[bill.job.status];
}

// Finished means repaired and paid.
export function isFinished({ job, paymentStatus }) {
  return job.status === "Completed" && paymentStatus === "Paid";
}

// What to pay, or null when the shop hasn't sent a price yet.
export function getAmountDue({ sentAt, sentAmount, paid, balance }) {
  if (sentAt) return Math.max(0, sentAmount - paid);
  return paid > 0 ? balance : null;
}

// Every task with its status in the customer's words. The first task for a part
// of the car also gets that part, so it can be labeled on the drawing.
export function getRepairs({ job, approvalStatus }) {
  const usedParts = new Set();

  return job.tasks.map((task) => {
    const part = carParts.find(
      ({ words, except }) => words.test(task.name) && !except?.test(task.name),
    );
    const isFirst = part && !usedParts.has(part.id);
    if (isFirst) usedParts.add(part.id);
    return {
      id: task.id,
      name: task.name,
      part: isFirst ? part : null,
      ...getProgress(task, approvalStatus),
    };
  });
}

// "3 days" and "Nov 24 to Nov 27", or null when a date is missing.
export function getRepairLength({ startDate, completionDate }) {
  if (!startDate || !completionDate) return null;
  const days = Math.round((new Date(completionDate) - new Date(startDate)) / 86_400_000);
  return {
    days: days < 1 ? "Same day" : `${days} day${days === 1 ? "" : "s"}`,
    dates: `${formatDay(startDate)} to ${formatDay(completionDate)}`,
  };
}

// "2026-11-27" becomes "Nov 27".
export function formatDay(date) {
  return formatDate(date).split(",")[0];
}

export function isSameName(first, second) {
  return first.trim().toLowerCase() === second.trim().toLowerCase();
}

function getProgress({ status }, approvalStatus) {
  if (status === "Completed") return { progress: "done", label: "Done" };
  if (status === "In Progress") return { progress: "fixing", label: "Being fixed" };
  if (approvalStatus === "Waiting") return { progress: "waiting", label: "Needs your approval" };
  return { progress: "waiting", label: "Not started" };
}
