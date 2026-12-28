import { useSyncExternalStore } from "react";

// TEMPORARY: job cards are saved in this browser only, so other computers can't
// see them yet. Once the database is ready, change useJobCards, createJobCard
// and updateJobCard to use it. The pages only use those three, so they can stay
// the same. A job card looks like this:
//
// {
//   id: 1001,                       // shown as "JC-1001"
//   dateCreated: "2026-12-24",      // every date is year-month-day
//   serviceType: "Major repair",
//   priority: "Normal",             // one of the priorities below
//   status: "Pending",              // one of the jobStatuses below
//   statusDates: { Pending: "2026-12-24" },
//   customerName: "Full name",
//   contactNumber: "9XXXXXXXXX",    // the 10 digits after +63
//   address: "Address",
//   vehicleMake: "Make", vehicleModel: "Model", plate: "ABC 1234",
//   color: "Color", mileage: "45200", transmission: "Automatic",
//   problem: "...", description: "...", initialInspection: "...",
//   tasks: [{ id: "...", name: "...", technician: "...", teamLeader: "...", laborCost: 500, status: "Pending" }],
//   parts: [{ id: "...", name: "...", partNumber: "...", quantity: 1, unitPrice: 500 }],
//   technicianFindings: "...", teamLeaderInspection: "...", recommendations: "...",
//   inspectionResult: "Not inspected", customerApproval: "Pending",
//   startDate: "", completionDate: "", additionalCharges: 0,
// }

// The choices on the job card form. Edit these to change what it shows.
export const jobStatuses = [
  "Pending",
  "In Progress",
  "Waiting for Parts",
  "For Inspection",
  "Completed",
  "Cancelled",
];
export const priorities = ["Low", "Normal", "High", "Urgent"];
export const taskStatuses = ["Pending", "In Progress", "Completed"];
export const transmissions = ["Manual", "Automatic", "CVT"];
export const approvalStatuses = ["Pending", "Approved", "Declined"];

// Names suggested while typing a technician or team leader. Empty until the
// database is ready.
export const technicians = [];
export const teamLeaders = [];

// The repair progress steps, in order. A cancelled job leaves them.
export const progressSteps = jobStatuses.filter((status) => status !== "Cancelled");

const storageKey = "jongbets-job-cards";
const noJobCards = [];
const listeners = new Set();
let savedText = null;
let jobCards = noJobCards;

// Every job card, newest first, updated whenever one is saved. It is null while
// the page is still loading.
export function useJobCards() {
  return useSyncExternalStore(subscribe, readJobCards, () => null);
}

export function getNextId(currentJobCards) {
  return Math.max(1000, ...currentJobCards.map(({ id }) => id)) + 1;
}

// Returns the new job card's id.
export function createJobCard(details) {
  const current = readJobCards();
  const id = getNextId(current);
  const received = {
    ...details,
    id,
    status: "Pending",
    statusDates: { Pending: details.dateCreated },
  };
  saveJobCards([changeStatus(received, details.status), ...current]);
  return id;
}

// changes holds only the details that are different.
export function updateJobCard(id, changes) {
  const { status, ...details } = changes;
  saveJobCards(
    readJobCards().map((job) => {
      if (job.id !== id) return job;
      const updated = { ...job, ...details };
      return status ? changeStatus(updated, status) : updated;
    }),
  );
}

export function getTotals({ tasks, parts, additionalCharges }) {
  const labor = tasks.reduce((sum, { laborCost }) => sum + Number(laborCost), 0);
  const partsCost = parts.reduce((sum, part) => sum + getSubtotal(part), 0);
  const additional = Number(additionalCharges);
  return { labor, parts: partsCost, additional, total: labor + partsCost + additional };
}

export function getSubtotal({ quantity, unitPrice }) {
  return Number(quantity) * Number(unitPrice);
}

export function formatJobNumber(id) {
  return `JC-${id}`;
}

export function formatMoney(amount) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(amount);
}

// "9171234567" becomes "0917 123 4567".
export function formatPhone(digits) {
  return digits.replace(/^(\d{3})(\d{3})(\d{4})$/, "0$1 $2 $3");
}

// Dates are "2026-12-24" text. Reading and writing them as UTC keeps the day
// the same in every time zone.
export function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

// Today's date in the Philippines. The "en-CA" format is year-month-day.
export function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Spaces are ignored so "KAD1375" finds "KAD 1375".
export function includesText(texts, search) {
  const simplify = (text) => text.toLowerCase().replaceAll(" ", "");
  return texts.some((text) => simplify(text).includes(simplify(search)));
}

// Moves a job to a status and records the day. Moving it back to an earlier
// status forgets the days of the later ones.
function changeStatus(job, status) {
  if (job.status === status) return job;

  const today = getToday();
  const order = jobStatuses.indexOf(status);
  const earlierDates = Object.entries(job.statusDates).filter(
    ([name]) => jobStatuses.indexOf(name) < order,
  );
  const changed = {
    ...job,
    status,
    statusDates: { ...Object.fromEntries(earlierDates), [status]: today },
  };

  if (!job.startDate && status !== "Pending" && status !== "Cancelled") changed.startDate = today;
  if (status === "Completed") changed.completionDate = job.completionDate || today;
  else if (job.status === "Completed") changed.completionDate = "";
  return changed;
}

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab saves a job card.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readJobCards() {
  try {
    const text = localStorage.getItem(storageKey);
    if (text !== savedText) {
      savedText = text;
      jobCards = text ? JSON.parse(text) : noJobCards;
    }
  } catch {
    // Storage is blocked or damaged. Keep what is in memory.
  }
  return jobCards;
}

function saveJobCards(newJobCards) {
  jobCards = newJobCards;
  try {
    const text = JSON.stringify(newJobCards);
    localStorage.setItem(storageKey, text);
    savedText = text;
  } catch {
    // Storage is blocked or full. The pages still work until they reload.
  }
  listeners.forEach((listener) => listener());
}
