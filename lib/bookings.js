import { useSyncExternalStore } from "react";

// TEMPORARY: bookings are saved in this browser only, so the shop can't see
// them yet. Once the database is ready, change useBookings and the functions
// below it to use it. The bookings page only uses those, so it can stay the
// same. A booking looks like this:
//
// {
//   id: "...",                      // unique
//   customer: "Full name",
//   car: "Make Model · ABC 1234",
//   service: "Brake inspection",
//   date: "2026-12-24",             // year-month-day
//   time: "10:30",                  // 24-hour, Philippine time
//   odometer: "45200",              // or ""
//   serviceType: "Minor repair",
//   concern: "What the customer wants checked",
//   status: "Pending",              // one of the statuses in lib/appointments.js
// }
//
// drafts holds one unfinished form for each customer, by full name.

const storageKey = "jongbets-bookings";
const nothingSaved = { bookings: [], drafts: {} };
const listeners = new Set();
let savedText = null;
let saved = nothingSaved;

// { bookings, drafts }, updated whenever something is saved. It is null while
// the page is still loading.
export function useBookings() {
  return useSyncExternalStore(subscribe, readSaved, () => null);
}

// Also removes the customer's draft, because it is now a booking.
export function createBooking(customer, details) {
  const { bookings, drafts } = readSaved();
  const booking = { ...details, id: crypto.randomUUID(), customer, status: "Pending" };
  save({ bookings: [...bookings, booking], drafts: { ...drafts, [customer]: undefined } });
}

// changes holds only the details that are different.
export function updateBooking(id, changes) {
  const { bookings, drafts } = readSaved();
  save({
    bookings: bookings.map((booking) => (booking.id === id ? { ...booking, ...changes } : booking)),
    drafts,
  });
}

export function saveDraft(customer, details) {
  const { bookings, drafts } = readSaved();
  save({ bookings, drafts: { ...drafts, [customer]: details } });
}

export function removeDraft(customer) {
  saveDraft(customer, undefined);
}

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab saves a booking.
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
      saved = text ? JSON.parse(text) : nothingSaved;
    }
  } catch {
    // Storage is blocked or damaged. Keep what is in memory.
  }
  return saved;
}

function save(newSaved) {
  saved = newSaved;
  try {
    const text = JSON.stringify(newSaved);
    localStorage.setItem(storageKey, text);
    savedText = text;
  } catch {
    // Storage is blocked or full. The page still works until it reloads.
  }
  listeners.forEach((listener) => listener());
}
