import { useSyncExternalStore } from "react";

// TEMPORARY: vehicles are saved in this browser only, so the shop can't see
// them yet. Once the database is ready, change useVehicles, saveVehicle and
// removeVehicle to use it. The pages only use those, so they can stay the same.
// A vehicle looks like this:
//
// {
//   id: "...",                      // unique
//   customer: "Full name",
//   name: "Make Model",
//   plate: "ABC 1234",
//   odometer: "45200",              // or ""
//   fuelType: "Gasoline",           // one of the fuelTypes below
//   bodyType: "Sedan",              // one of the bodyTypes in lib/carBodies.js
//   isPrimary: true,                // one per customer
//   isRemoved: true,                // only on removed ones
// }

// The choices on the vehicle form. Edit these to change what it shows.
export const fuelTypes = ["Gasoline", "Diesel", "Hybrid", "Electric"];

const storageKey = "jongbets-vehicles";
const noVehicles = [];
const listeners = new Set();
let savedText = null;
let saved = noVehicles;

// The customer's vehicles, primary one first: the ones they saved, and the ones
// on their job cards. bills come from useCustomerBills. It is null while the
// page is still loading.
export function useVehicles(customer, bills) {
  const allSaved = useSyncExternalStore(subscribe, readSaved, () => null);
  if (allSaved === null || bills === null) return null;

  const own = allSaved.filter((vehicle) => vehicle.customer === customer);
  // What the customer saved wins over the job card of the same car.
  const fromJobs = bills.map(({ job }) => {
    const vehicle = fromJobCard(job, customer);
    return own.find(({ id }) => id === vehicle.id) ?? findPlate(own, job.plate) ?? vehicle;
  });
  // Each car once. A Map keeps the first place it was in.
  const byId = new Map([...fromJobs, ...own].map((vehicle) => [vehicle.id, vehicle]));
  const vehicles = [...byId.values()].filter(({ isRemoved }) => !isRemoved);

  const primary = vehicles.find(({ isPrimary }) => isPrimary) ?? vehicles[0];
  return vehicles
    .map((vehicle) => ({ ...vehicle, isPrimary: vehicle === primary }))
    .toSorted((a, b) => b.isPrimary - a.isPrimary);
}

// Adds the vehicle, or replaces the one with the same id. Returns its id.
export function saveVehicle(vehicle) {
  const id = vehicle.id ?? createId();
  const others = readSaved()
    .filter((other) => other.id !== id)
    .map((other) =>
      vehicle.isPrimary && other.customer === vehicle.customer
        ? { ...other, isPrimary: false }
        : other,
    );
  save([...others, { ...vehicle, id }]);
  return id;
}

// Keeps a note that it was removed, so its job card doesn't bring it back.
export function removeVehicle(vehicle) {
  saveVehicle({ ...vehicle, isPrimary: false, isRemoved: true });
}

// "abc-1234" finds "ABC 1234".
export function findPlate(vehicles, plate) {
  return vehicles.find((vehicle) => simplifyPlate(vehicle.plate) === simplifyPlate(plate));
}

// How a car is written on the booking and rescue forms.
export function formatVehicle({ name, plate }) {
  return `${name} · ${plate}`;
}

function fromJobCard(job, customer) {
  return {
    id: `job-${simplifyPlate(job.plate)}`,
    customer,
    name: `${job.vehicleMake} ${job.vehicleModel}`,
    plate: job.plate,
    odometer: job.mileage ?? "",
    fuelType: "",
    bodyType: job.bodyType ?? "",
  };
}

function simplifyPlate(plate) {
  return plate.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab saves a vehicle.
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
      saved = text ? JSON.parse(text) : noVehicles;
    }
  } catch {
    // Storage is blocked or damaged. Keep what is in memory.
  }
  return saved;
}

function save(newVehicles) {
  saved = newVehicles;
  try {
    const text = JSON.stringify(newVehicles);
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
