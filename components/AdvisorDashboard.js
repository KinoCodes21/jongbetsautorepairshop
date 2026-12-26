"use client";

import { useState } from "react";
import AdvisorChat from "@/components/AdvisorChat";
import { appointments, jobCards, summary, vehiclesReceived } from "@/lib/sampleData";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton =
  "cursor-pointer bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500";
const card = "rounded-2xl border border-card-line bg-card";

export default function AdvisorDashboard({ user, today }) {
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("week");

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 text-ink pt-5 pb-24 sm:px-7">
      <TopBar user={user} date={today.long} search={search} onSearch={setSearch} />

      <div className="mt-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mt-[clamp(1.5rem,8svh,5.5rem)]">
        <div className="lg:pl-2">
          <h2 className="text-2xl font-semibold">
            {today.greeting}, {user.firstName}
          </h2>
          <p className="mt-3 text-base text-ink-muted sm:text-lg xl:text-xl">
            {plural(summary.activeJobs, "job")} in the bays ·{" "}
            {plural(summary.appointmentsToday, "appointment")} today ·{" "}
            {plural(summary.pendingApprovals.count, "car")} waiting for approval
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 text-sm">
          <PeriodButton value="week" period={period} onSelect={setPeriod}>
            Week
          </PeriodButton>
          <PeriodButton value="month" period={period} onSelect={setPeriod}>
            Month
          </PeriodButton>
          <p className="flex h-11 items-center rounded-full bg-control px-4.5">
            {today.short}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard label="Active job cards" value={summary.activeJobs} highlighted>
          All stages
        </StatCard>
        <StatCard label="Today’s appointments" value={summary.appointmentsToday}>
          {summary.needsConfirmation > 0 ? (
            <span className="text-accent">{summary.needsConfirmation} to confirm</span>
          ) : (
            <span className="text-ink-muted">None to confirm</span>
          )}
        </StatCard>
        <StatCard label="Pending approvals" value={summary.pendingApprovals.count}>
          {summary.pendingApprovals.count > 0 ? (
            <span className="font-mono text-ink-soft">{summary.pendingApprovals.plate}</span>
          ) : (
            <span className="text-ink-muted">No cars waiting</span>
          )}
        </StatCard>
        <StatCard label="Ready for release" value={summary.readyForRelease.count}>
          {summary.readyForRelease.count > 0 ? (
            <span className="font-mono text-plate-ready">{summary.readyForRelease.plate}</span>
          ) : (
            <span className="text-ink-muted">No cars ready</span>
          )}
        </StatCard>
      </div>

      <div className="mt-4.5 grid gap-3.5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <VehiclesChart bars={vehiclesReceived[period]} period={period} />
        <CalendarCard today={today} />
      </div>

      <JobCardsTable search={search} />

      <AdvisorChat />
    </main>
  );
}

function plural(count, noun) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function TopBar({ user, date, search, onSearch }) {
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-4 sm:gap-x-4">
      <div className="mr-auto flex flex-col lg:flex-row lg:items-baseline lg:gap-x-6 xl:gap-x-16">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-xs text-ink-muted">{date}</p>
      </div>

      <label className="relative order-last w-full xl:order-none xl:w-80">
        <span className="sr-only">Search customer or plate number</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
        >
          <path d="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15 15l6 6" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search customer or plate number"
          className={`h-11 w-full rounded-full border border-card-line bg-control pr-4 pl-11 text-base placeholder:text-ink-muted sm:text-sm ${focusRing}`}
        />
      </label>

      {/* TODO: start a new job card or booking. */}
      <button type="button" className={`h-10.5 rounded-full px-4 text-sm sm:px-6 ${yellowButton} ${focusRing}`}>
        + New
      </button>

      {/* TODO: open the notifications. */}
      <button
        type="button"
        aria-label="Notifications"
        className={`flex size-10.5 cursor-pointer items-center justify-center rounded-full bg-control transition-colors hover:bg-control-hover ${focusRing}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-5"
        >
          <path d="M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 21h4" />
        </svg>
      </button>

      <div className="flex items-center gap-3 sm:border-l sm:border-line sm:pl-4">
        <div className="hidden text-right sm:block">
          <p className="text-[13px] font-semibold">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-[11px] text-ink-muted">{user.role}</p>
        </div>
        {/* TODO: show the user's photo. */}
        <span
          aria-hidden="true"
          className="flex size-10.5 items-center justify-center rounded-full bg-zinc-600 text-sm text-white font-semibold"
        >
          {user.firstName[0]}
          {user.lastName[0]}
        </span>
      </div>
    </header>
  );
}

function PeriodButton({ value, period, onSelect, children }) {
  const isSelected = value === period;
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(value)}
      className={`h-11 cursor-pointer rounded-full px-5 transition-colors ${
        isSelected ? "bg-brand text-black" : "bg-control hover:bg-control-hover"
      } ${focusRing}`}
    >
      {children}
    </button>
  );
}

function StatCard({ label, value, highlighted = false, children }) {
  return (
    <section
      className={`px-4 py-4 leading-tight ${
        highlighted ? "rounded-2xl border border-brand bg-brand text-black" : card
      }`}
    >
      <h3 className={`text-sm ${highlighted ? "" : "text-ink-soft"}`}>{label}</h3>
      <p className="mt-2 text-[2.625rem] leading-none font-bold">{value}</p>
      <p className="mt-0.5 text-xs">{children}</p>
    </section>
  );
}

function VehiclesChart({ bars, period }) {
  // At least 1, so a week of zeros doesn't divide by zero.
  const highest = Math.max(1, ...bars.map((bar) => bar.count));

  return (
    <section className={`flex flex-col p-5 ${card}`}>
      <h3 className="font-semibold">Vehicles received</h3>
      {bars.length === 0 && (
        <p className="flex min-h-60 flex-1 items-center justify-center text-sm text-ink-muted">
          No vehicles received this {period}
        </p>
      )}
      <ul className={bars.length === 0 ? "hidden" : "mt-4 flex min-h-56 flex-1 justify-around"}>
        {bars.map((bar, index) => (
          <li key={bar.label} className="flex flex-1 flex-col items-center gap-2 text-center">
            <div className="flex w-full flex-1 flex-col items-center justify-end">
              <span className="mb-2 text-sm leading-none font-semibold">{bar.count}</span>
              {/* 1.375rem leaves room for the number above the tallest bar. */}
              <div
                style={{ height: `calc((100% - 1.375rem) * ${bar.count / highest})` }}
                className={`w-4/5 max-w-9.5 rounded-lg ${
                  index === bars.length - 1 ? "bg-brand" : "bg-bar"
                }`}
              />
            </div>
            <span className="text-xs text-ink-muted">{bar.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CalendarCard({ today }) {
  const { activeJobs, readyForRelease } = summary;
  const readyPercent =
    activeJobs === 0 ? 0 : Math.round((readyForRelease.count / activeJobs) * 100);

  return (
    <section className={`p-5 ${card}`}>
      <h3 className="text-center font-semibold">{today.month}</h3>
      <ul className="mt-3 grid grid-cols-6 text-center">
        {today.days.map(({ day, date, isToday }) => (
          <li
            key={date}
            aria-current={isToday ? "date" : undefined}
            className={`mx-auto w-full max-w-12.5 rounded-xl py-2 leading-tight ${
              isToday ? "bg-brand font-semibold text-black" : ""
            }`}
          >
            <span className={`block text-xs ${isToday ? "" : "text-ink-muted"}`}>{day}</span>
            <span className="block text-sm">{date}</span>
          </li>
        ))}
      </ul>

      {appointments.length === 0 && (
        <p className="flex h-22 items-center justify-center text-sm text-ink-muted">
          No appointments today
        </p>
      )}
      <ul className={appointments.length === 0 ? "hidden" : "mt-3 space-y-1.5 text-sm"}>
        {appointments.map(({ time, customer }) => (
          <li key={time}>
            <span className="font-semibold text-accent">{time}</span> · {customer}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-line px-4 py-3">
        <div>
          <h4 className="text-sm font-semibold">Jobs ready</h4>
          <p className="text-xs text-ink-muted">
            {readyForRelease.count} of {activeJobs} active
          </p>
        </div>
        <div className="relative size-13">
          <svg viewBox="0 0 52 52" fill="none" strokeWidth="5" aria-hidden="true" className="-rotate-90">
            <circle cx="26" cy="26" r="23" className="stroke-line" />
            <circle
              cx="26"
              cy="26"
              r="23"
              pathLength="100"
              strokeDasharray={`${readyPercent} 100`}
              className="stroke-brand"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs">
            {readyPercent}%
          </span>
        </div>
      </div>
    </section>
  );
}

const statusColors = {
  "For approval": "bg-brand text-black",
  Repairing: "bg-control-hover",
  Ready: "bg-ready text-ready-ink",
};

function JobCardsTable({ search }) {
  // Spaces are ignored so "KAD1375" finds "KAD 1375".
  const simplify = (text) => text.toLowerCase().replaceAll(" ", "");
  const matches = jobCards.filter((job) =>
    [job.customer, job.plate].some((text) => simplify(text).includes(simplify(search))),
  );

  return (
    <section className={`mt-4.5 p-5 ${card}`}>
      <h3 className="font-semibold">Job cards</h3>
      <div className="relative overflow-x-auto">
        <table className="mt-2 w-full min-w-[40rem] table-fixed text-left text-sm">
          <thead className="text-ink-soft">
            <tr className="border-b border-line">
              <th scope="col" className="w-[14%] px-2 py-3 font-semibold">Plate</th>
              <th scope="col" className="w-[20%] px-2 py-3 font-semibold">Customer</th>
              <th scope="col" className="w-[25%] px-2 py-3 font-semibold">Vehicle</th>
              <th scope="col" className="w-[23%] px-2 py-3 font-semibold">Concern</th>
              <th scope="col" className="w-[18%] px-2 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((job) => (
              <tr key={job.plate} className="border-b border-line">
                <td className="px-2 py-2.5 font-mono">{job.plate}</td>
                <td className="px-2 py-2.5">{job.customer}</td>
                <td className="px-2 py-2.5">{job.vehicle}</td>
                <td className="px-2 py-2.5">{job.concern}</td>
                <td className="px-2 py-2.5">
                  <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-xs leading-5 ${statusColors[job.status]}`}>
                    {job.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" className={matches.length === 0 ? "px-2 py-8 text-center text-sm text-ink-muted" : "sr-only"}>
        {matches.length === 0 &&
          (jobCards.length === 0 ? "No job cards yet" : `No job cards match “${search.trim()}”`)}
      </p>
    </section>
  );
}
