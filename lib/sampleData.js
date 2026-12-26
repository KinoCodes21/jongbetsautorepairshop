// Made-up data for the service advisor dashboard. Replace each export with a
// database query once the ERD is final.

export const today = {
  long: "Thursday, December 24, 2026",
  short: "Dec 24, 2026",
  month: "December 2026",
};

export const summary = {
  activeJobs: 6,
  appointmentsToday: 3,
  needsConfirmation: 1,
  pendingApprovals: { count: 1, plate: "KAD 1375" },
  readyForRelease: { count: 1, plate: "NCE 5534" },
};

// The last bar in each list is the current day or week.
export const vehiclesReceived = {
  week: [
    { label: "Fri", count: 4 },
    { label: "Sat", count: 7 },
    { label: "Mon", count: 5 },
    { label: "Tue", count: 6 },
    { label: "Wed", count: 3 },
    { label: "Thu", count: 5 },
  ],
  month: [
    { label: "Dec 1–5", count: 22 },
    { label: "Dec 7–12", count: 28 },
    { label: "Dec 14–19", count: 31 },
    { label: "Dec 21–24", count: 19 },
  ],
};

export const calendarDays = [
  { day: "Mon", date: 21 },
  { day: "Tue", date: 22 },
  { day: "Wed", date: 23 },
  { day: "Thu", date: 24, isToday: true },
  { day: "Fri", date: 25 },
  { day: "Sat", date: 26 },
];

export const appointments = [
  { time: "9:00", customer: "Ramon Dela Cruz" },
  { time: "1:30", customer: "Liza Manalo" },
  { time: "3:00", customer: "Arnel Reyes" },
];

export const jobCards = [
  {
    plate: "KAD 1375",
    customer: "Maria Lopez",
    vehicle: "Mitsubishi L300 2017",
    concern: "Low engine power",
    status: "For approval",
  },
  {
    plate: "MAB 2268",
    customer: "Carla Gomez",
    vehicle: "Ford Ranger 2018",
    concern: "Under-chassis noise",
    status: "Repairing",
  },
  {
    plate: "NCE 5534",
    customer: "Ana Villar",
    vehicle: "Nissan Navara 2021",
    concern: "Brake pads",
    status: "Ready",
  },
];

export const rescueRequest = { count: 1, customer: "Joy Santos", problem: "Flat battery" };
