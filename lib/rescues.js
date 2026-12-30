import { useSyncExternalStore } from "react";

// TEMPORARY: rescue requests are saved in this browser only, so the shop
// only gets them when the customer uses this same browser. Once the database is
// ready, change useRescues, createRescue and updateRescue to use it. A request
// looks like this:
//
// {
//   id: "...",                      // unique
//   customer: "Full name",
//   car: "Make Model · ABC 1234",
//   service: "Brake inspection",    // or ""
//   place: "Street, barangay, city",
//   location: { lat: 14.59, lng: 120.98 },  // or null when the address was typed
//   phone: "9XXXXXXXXX",            // the 10 digits after +63
//   odometer: "45200",              // or ""
//   problem: "Flat tire",           // one of the problems below
//   details: "Landmarks",           // or ""
//   status: "Sent",                 // Sent, Received, On the way, Arrived or Cancelled
//   sentAt: "2026-12-24T02:24:00.000Z",
//
//   // The service advisor fills these in. etaAt is when etaMinutes was set.
//   supervisor: "Full name", receivedAt: "...",
//   etaMinutes: 12, etaAt: "...", arrivedAt: "...",
// }

export const problems = ["Won't start", "Flat tire", "Overheating", "Accident"];

const storageKey = "jongbets-rescues";
const noRescues = [];
const listeners = new Set();
let savedText = null;
let saved = noRescues;

// Every request, oldest first, updated whenever something is saved. It is null
// while the page is still loading.
export function useRescues() {
  return useSyncExternalStore(subscribe, readSaved, () => null);
}

// The customer's newest request, or undefined.
export function getLatestRescue(rescues, customer) {
  return rescues?.findLast((rescue) => rescue.customer === customer);
}

// Requests the shop has not accepted yet, oldest first.
export function getNewRescues(rescues) {
  return (rescues ?? []).filter(({ status }) => status === "Sent");
}

// Active means the crew is still needed and has not arrived.
export function isActive(rescue) {
  return Boolean(rescue) && !["Arrived", "Cancelled"].includes(rescue.status);
}

export function createRescue(customer, details) {
  const rescue = {
    ...details,
    id: createId(),
    customer,
    status: "Sent",
    sentAt: new Date().toISOString(),
  };
  save([...readSaved(), rescue]);
}

// changes holds only the details that are different.
export function updateRescue(id, changes) {
  save(readSaved().map((rescue) => (rescue.id === id ? { ...rescue, ...changes } : rescue)));
}

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab saves a request.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readSaved() {
  try {
    const text = localStorage.getItem(storageKey);
    if (text !== savedText) {
      savedText = text;
      saved = text ? JSON.parse(text) : noRescues;
    }
  } catch {
    // Storage is blocked or damaged. Keep what is in memory.
  }
  return saved;
}

function save(newRescues) {
  saved = newRescues;
  try {
    const text = JSON.stringify(newRescues);
    localStorage.setItem(storageKey, text);
    savedText = text;
  } catch {
    // Storage is blocked or full. The page still works until it reloads.
  }
  listeners.forEach((listener) => listener());
}

// Not crypto.randomUUID, which is missing when a phone opens the dev server by IP address.
function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
