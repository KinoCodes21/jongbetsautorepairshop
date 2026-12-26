"use client";

import { useState } from "react";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";
import { statuses } from "@/lib/appointments";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton =
  "cursor-pointer bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500";
const outlineButton =
  "cursor-pointer border border-card-line transition-colors hover:bg-control-hover";
const card = "rounded-2xl border border-card-line bg-card";

const statusColors = {
  Pending: "bg-brand text-black",
  Confirmed: "bg-control-hover",
  "Checked in": "bg-[#1c4a2a] text-green-100",
  "In progress": "bg-[#1e3a63] text-blue-100",
  Completed: "bg-[#17454d] text-cyan-100",
  Rescheduled: "bg-[#41305f] text-purple-100",
  Cancelled: "bg-[#5a2633] text-rose-100",
};

const noFilters = { time: "", customer: "", vehicle: "", service: "", status: "" };

export default function AdvisorAppointments({ user, appointments, now }) {
  const [customerSearch, setCustomerSearch] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(noFilters);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [selectedDate, setSelectedDate] = useState(now.date);
  const [selectedId, setSelectedId] = useState(null);
  const [month, setMonth] = useState(now.date.slice(0, 7));

  const sorted = appointments.toSorted((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
  );
  const dayAppointments = sorted.filter(({ date }) => date === selectedDate);
  const matches = dayAppointments.filter(
    (appointment) =>
      includesText([appointment.customer, appointment.plate], customerSearch) &&
      includesText(
        [
          formatTime(appointment.time),
          appointment.customer,
          appointment.vehicle,
          appointment.plate,
          appointment.service,
          appointment.status,
        ],
        search,
      ) &&
      matchesFilters(appointment, filters),
  );
  const upcoming = sorted
    .filter(
      ({ date, time, status }) =>
        `${date} ${time}` >= `${now.date} ${now.time}` &&
        (status === "Pending" || status === "Confirmed"),
    )
    .slice(0, 2);
  const selected = dayAppointments.find(({ id }) => id === selectedId);

  function selectDate(date) {
    setSelectedDate(date);
    setMonth(date.slice(0, 7));
    setSelectedId(null);
    // The customers, vehicles and services to filter by differ from day to day.
    setFilters({ ...noFilters, time: filters.time, status: filters.status });
  }

  function openAppointment({ id, date }) {
    if (date === selectedDate) setMonth(date.slice(0, 7));
    else selectDate(date);
    setSelectedId(id);
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7">
      <AdvisorTopBar
        title="Appointments"
        user={user}
        search={customerSearch}
        onSearch={setCustomerSearch}
      />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="rounded-lg border border-brand/60 bg-brand/20 px-3 py-1.5 text-2xl font-semibold text-accent sm:text-3xl lg:ml-2">
          {dayAppointments.length} appointment{dayAppointments.length === 1 ? "" : "s"}
        </h2>
        <div className="flex flex-wrap gap-3 text-sm xl:w-[22.5rem]">
          {/* TODO: open the add appointment form. */}
          <button type="button" className={`h-11 rounded-full px-5 ${yellowButton} ${focusRing}`}>
            + Add appointment
          </button>
          {/* TODO: link to the walk-in booking page. */}
          <button type="button" className={`h-11 cursor-pointer rounded-full border border-ink-muted px-5 transition-colors hover:bg-control-hover ${focusRing}`}>
            + Walk-in
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_22.5rem] xl:grid-rows-[auto_1fr]">
        <div className="space-y-3.5">
          <Calendar
            month={month}
            onMonthChange={setMonth}
            today={now.date}
            selectedDate={selectedDate}
            onSelect={selectDate}
            bookedDates={new Set(appointments.map(({ date }) => date))}
          />
          <UpcomingAppointments
            upcoming={upcoming}
            today={now.date}
            onOpen={openAppointment}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3.5 sm:col-span-2 sm:row-start-2 xl:col-span-1 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <div className="flex gap-2.5">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search appointments</span>
              <Icon
                path="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15 15l6 6"
                className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search appointments"
                className={`h-11 w-full rounded-full border border-card-line bg-control pr-4 pl-11 text-base placeholder:text-ink-muted sm:text-sm ${focusRing}`}
              />
            </label>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="appointment-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-card-line bg-control px-3 sm:gap-2 sm:px-4 text-sm font-medium text-accent transition-colors hover:bg-control-hover ${focusRing}`}
            >
              <Icon path="M3 4h18l-7 9v7l-4-2v-5z" className="size-4" />
              Filters
              <Icon path={filtersOpen ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} className="size-4" />
            </button>
          </div>

          <section className={`flex-1 p-5 ${card}`}>
            <h3 className="font-semibold">
              {formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" })}
            </h3>
            <div id="appointment-filters" hidden={!filtersOpen}>
              <Filters
                filters={filters}
                onChange={setFilters}
                appointments={dayAppointments}
              />
            </div>
            <AppointmentsTable
              appointments={matches}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <p
              role="status"
              className={
                matches.length === 0
                  ? "px-2 py-16 text-center text-sm text-ink-muted"
                  : "sr-only"
              }
            >
              {matches.length === 0 &&
                (dayAppointments.length === 0
                  ? "No appointments on this day"
                  : "No appointments match your search or filters")}
            </p>
          </section>
        </div>

        <SelectedBooking booking={selected} />
      </div>

      <AdvisorChat />
    </main>
  );
}

function Filters({ filters, onChange, appointments }) {
  const optionsFor = (field) =>
    [...new Set(appointments.map((appointment) => appointment[field]))].sort();
  const fields = [
    { name: "time", label: "Time", all: "Any time", options: ["Morning", "Afternoon"] },
    { name: "customer", label: "Customer", all: "All customers", options: optionsFor("customer") },
    { name: "vehicle", label: "Vehicle", all: "All vehicles", options: optionsFor("vehicle") },
    { name: "service", label: "Service", all: "All services", options: optionsFor("service") },
    { name: "status", label: "Status", all: "All statuses", options: statuses },
  ];

  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 min-[87.5rem]:grid-cols-5">
      {fields.map(({ name, label, all, options }) => (
        <label key={name} className="min-w-0 text-xs font-medium text-ink-soft">
          {label}
          <span className="relative mt-1.5 block">
            <select
              value={filters[name]}
              onChange={(event) => onChange({ ...filters, [name]: event.target.value })}
              className={`h-10 w-full cursor-pointer appearance-none truncate rounded-lg border border-card-line bg-control pr-7 pl-2.5 text-base font-normal text-ink sm:text-[13px] ${focusRing}`}
            >
              <option value="" className="bg-page-from">{all}</option>
              {options.map((option) => (
                <option key={option} value={option} className="bg-page-from">
                  {option}
                </option>
              ))}
            </select>
            <Icon
              path="M6 9l6 6 6-6"
              className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2"
            />
          </span>
        </label>
      ))}
    </div>
  );
}

function AppointmentsTable({ appointments, selectedId, onSelect }) {
  return (
    <div className="relative mt-3 overflow-x-auto">
      <table className="w-full min-w-[40rem] table-fixed text-left text-sm">
        <thead className="text-ink-soft">
          <tr className="border-b border-line">
            <th scope="col" className="w-[15%] px-2 py-3 font-semibold">Time</th>
            <th scope="col" className="w-[22%] px-2 py-3 font-semibold">Customer</th>
            <th scope="col" className="w-[23%] px-2 py-3 font-semibold">Vehicle</th>
            <th scope="col" className="w-[21%] px-2 py-3 font-semibold">Service</th>
            <th scope="col" className="w-[19%] px-2 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map(({ id, time, customer, vehicle, service, status }) => (
            <tr
              key={id}
              className={`relative border-b border-line transition-colors ${
                id === selectedId ? "bg-brand/15" : "hover:bg-control-hover/50"
              }`}
            >
              <td className="px-2 py-3 font-semibold">
                {/* after:inset-0 makes the whole row clickable. */}
                <button
                  type="button"
                  aria-pressed={id === selectedId}
                  aria-label={`${formatTime(time)}, ${customer}`}
                  onClick={() => onSelect(id)}
                  className={`cursor-pointer rounded-sm after:absolute after:inset-0 ${focusRing}`}
                >
                  {formatTime(time)}
                </button>
              </td>
              <td className="px-2 py-3">{customer}</td>
              <td className="px-2 py-3">{vehicle}</td>
              <td className="px-2 py-3">{service}</td>
              <td className="px-2 py-3">
                <span
                  className={`inline-block rounded-full px-3 py-0.5 text-xs leading-5 whitespace-nowrap ${statusColors[status]}`}
                >
                  {status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Calendar({ month, onMonthChange, today, selectedDate, onSelect, bookedDates }) {
  return (
    <section aria-label="Calendar" className={`p-5 ${card}`}>
      <div className="flex items-center justify-between">
        <div>
          <p aria-hidden="true" className="text-[11px] font-medium tracking-wider text-ink-muted">
            CALENDAR
          </p>
          <h3 aria-live="polite" className="text-xl font-semibold">
            {formatDate(`${month}-01`, { month: "long", year: "numeric" })}
          </h3>
        </div>
        <div className="flex gap-1.5">
          <MonthButton
            label="Previous month"
            path="M15 6l-6 6 6 6"
            onClick={() => onMonthChange(addMonths(month, -1))}
          />
          <MonthButton
            label="Next month"
            path="M9 6l6 6-6 6"
            onClick={() => onMonthChange(addMonths(month, 1))}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-0.5 text-center text-sm">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <span key={day} aria-hidden="true" className="pb-1 text-xs text-ink-muted">
            {day}
          </span>
        ))}
        {getCalendarDates(month).map((date) => {
          const isSelected = date === selectedDate;
          const isBooked = bookedDates.has(date);
          const fullDate = formatDate(date, { weekday: "long", month: "long", day: "numeric" });
          let color = "hover:bg-control-hover";
          if (isSelected) color = "bg-brand font-semibold text-black";
          else if (date === today) color += " font-semibold text-accent";
          else if (!date.startsWith(month)) color += " text-ink-muted";

          return (
            <button
              key={date}
              type="button"
              aria-label={isBooked ? `${fullDate}, has appointments` : fullDate}
              aria-pressed={isSelected}
              aria-current={date === today ? "date" : undefined}
              onClick={() => onSelect(date)}
              className={`relative mx-auto h-9 w-full max-w-10 cursor-pointer rounded-lg transition-colors ${color} ${focusRing}`}
            >
              {Number(date.slice(8))}
              {isBooked && (
                <span
                  className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full ${
                    isSelected ? "bg-black" : "bg-accent"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MonthButton({ label, path, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex size-9 items-center justify-center rounded-lg ${outlineButton} ${focusRing}`}
    >
      <Icon path={path} className="size-4" />
    </button>
  );
}

// The next two appointments that are still pending or confirmed.
function UpcomingAppointments({ upcoming, today, onOpen }) {
  if (upcoming.length === 0) {
    return (
      <p className="rounded-lg border border-card-line bg-card px-4 py-3.5 text-center text-sm text-ink-muted">
        No upcoming appointments
      </p>
    );
  }

  return (
    <ul aria-label="Upcoming appointments" className="space-y-1.5">
      {upcoming.map((appointment) => (
        <li key={appointment.id}>
          <button
            type="button"
            onClick={() => onOpen(appointment)}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border border-card-line bg-card px-4 py-2.5 text-left transition-colors hover:bg-control-hover ${focusRing}`}
          >
            <span className="w-18 shrink-0 text-sm font-semibold text-accent">
              {formatTime(appointment.time)}
            </span>
            <span className="min-w-0 border-l-2 border-brand pl-3">
              <span className="block truncate text-sm font-semibold">{appointment.customer}</span>
              <span className="block truncate text-xs text-ink-muted">
                {appointment.date !== today &&
                  `${formatDate(appointment.date, { month: "short", day: "numeric" })} · `}
                {appointment.service}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function SelectedBooking({ booking }) {
  const details = [
    ["Customer", booking?.customer],
    ["Vehicle", booking?.vehicle],
    ["Contact", booking?.contact],
    ["Service", booking?.service],
    ["Time", booking && formatTime(booking.time)],
  ];
  const disabled = "disabled:pointer-events-none disabled:opacity-50";

  return (
    <section className={`self-start p-5 ${card}`}>
      <h3 className="font-semibold">Selected booking</h3>
      {!booking && (
        <p className="mt-1 text-sm text-ink-muted">Pick an appointment to see its details.</p>
      )}
      <dl className="mt-2 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-line py-3">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="min-w-0 text-right wrap-break-word">{value ?? "—"}</dd>
          </div>
        ))}
      </dl>
      {/* TODO: save these to the database. */}
      <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
        <button
          type="button"
          disabled={!booking}
          className={`h-10.5 rounded-full px-5 ${yellowButton} ${disabled} ${focusRing}`}
        >
          Confirm
        </button>
        <button
          type="button"
          disabled={!booking}
          className={`h-10.5 rounded-full px-5 ${outlineButton} ${disabled} ${focusRing}`}
        >
          Reschedule
        </button>
        <button
          type="button"
          disabled={!booking}
          className={`h-10.5 rounded-full px-5 ${outlineButton} ${disabled} ${focusRing}`}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}

function Icon({ path, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={path} />
    </svg>
  );
}

// Spaces are ignored so "KAD1375" finds "KAD 1375".
function includesText(texts, search) {
  const simplify = (text) => text.toLowerCase().replaceAll(" ", "");
  return texts.some((text) => simplify(text).includes(simplify(search)));
}

function matchesFilters(appointment, filters) {
  const timeOfDay = appointment.time < "12:00" ? "Morning" : "Afternoon";
  return Object.entries(filters).every(
    ([field, wanted]) =>
      wanted === "" || wanted === (field === "time" ? timeOfDay : appointment[field]),
  );
}

// "15:00" becomes "3:00 PM".
function formatTime(time) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}

// Dates are "2026-12-24" text. Reading and writing them as UTC keeps the day
// the same in every time zone.
function formatDate(date, options) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(date));
}

// addMonths("2026-12", 1) is "2027-01".
function addMonths(month, amount) {
  const date = new Date(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
}

// Every date in the month, plus the days that fill its first and last week.
// Weeks start on Monday.
function getCalendarDates(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const daysBefore = (new Date(`${month}-01`).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const total = Math.ceil((daysBefore + daysInMonth) / 7) * 7;

  return Array.from({ length: total }, (_, index) =>
    new Date(Date.UTC(year, monthNumber - 1, 1 - daysBefore + index)).toISOString().slice(0, 10),
  );
}
