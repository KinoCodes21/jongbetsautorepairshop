// Empty until the database is ready. Replace this with a database query once
// the ERD is final. The appointments page expects each one to look like this:
//
// {
//   id: 1,                      // unique
//   date: "2026-12-24",         // year-month-day
//   time: "15:00",              // 24-hour, Philippine time
//   customer: "Full name",
//   contact: "Phone number",
//   vehicle: "Make Model Year",
//   plate: "ABC 1234",
//   service: "Oil change",
//   status: "Pending",          // one of the statuses below
// }
export const appointments = [];

export const statuses = [
  "Pending",
  "Confirmed",
  "Checked in",
  "In progress",
  "Completed",
  "Rescheduled",
  "Cancelled",
];
