// The choices on the walk-in booking form. Edit these to change what it shows.

// 24-hour, Philippine time.
export const timeSlots = ["08:30", "10:30", "13:00", "15:00"];

export const serviceTypes = ["Minor repair", "Routine maintenance", "Major repair", "Overhaul"];

export const conditionChecks = [
  "Scratches or dents",
  "Broken lights or glass",
  "Warning lights on",
  "Spare tire and tools",
  "Valuables removed",
];

// Cars the shop already knows, used for the plate check. Empty until the
// database is ready. Replace this with a database query once the ERD is final.
// Each one should look like this:
//
// {
//   plate: "ABC 1234",
//   vehicle: "Make Model",
//   firstName: "First name",
//   lastName: "Last name",
//   phone: "9XXXXXXXXX",       // the 10 digits after +63
// }
export const registeredVehicles = [];
