"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import CustomerChat from "@/components/CustomerChat";
import CustomerTopBar from "@/components/CustomerTopBar";
import { formatPesos, getNotifications } from "@/lib/customerBills";
import { shop } from "@/lib/customerHome";
import { formatDate } from "@/lib/jobCards";
import {
  formatOdometer,
  getYears,
  historyStatuses,
  useServiceHistory,
} from "@/lib/serviceHistory";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const badgeColors = {
  Completed: "border-plate-ready text-plate-ready",
  "In progress": "border-accent text-accent",
  Upcoming: "border-ink-muted text-ink-soft",
};

export default function CustomerHistory({ user, advisor }) {
  const router = useRouter();
  const [filter, setFilter] = useState("All");
  const chatRef = useRef(null);
  const history = useServiceHistory(user);

  const bills = history?.bills ?? [];
  const services = history?.services ?? [];
  const shown = services.filter(({ status }) => filter === "All" || status === filter);
  const cars = [...new Set(services.map(({ car }) => car))];

  return (
    <div className="min-w-0 text-ink">
      <CustomerTopBar
        user={user}
        jobs={bills.map(({ job }) => job)}
        onSelectJob={(id) => router.push(`/customer?job=${id}`)}
        notifications={getNotifications(bills).map((notification) => ({
          ...notification,
          onOpen: (button) => chatRef.current.openChat(button),
        }))}
      />

      {/* The space at the bottom keeps the chat button off the totals. */}
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-28 sm:px-7">
        <h1 className="text-2xl font-bold sm:text-3xl">Service history</h1>
        <p className="mt-1 text-ink-muted">See the past, current and upcoming work on your cars.</p>
        {/* TODO: remove this note once job cards and bookings are in the database. */}
        <p className="mt-3 text-sm font-medium text-accent">
          Test mode: only shows services saved in this browser.
        </p>

        {history && (
          <section
            aria-labelledby="services-title"
            className="mt-5 rounded-2xl border border-card-line bg-card p-4 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <h2 id="services-title" className="text-lg font-semibold">
                  Your services
                </h2>
                <p className="mt-0.5 text-sm wrap-break-word text-ink-muted">
                  {services.length} service{services.length !== 1 && "s"}
                  {cars.length === 1 && ` · ${cars[0]}`}
                  {cars.length > 1 && ` · ${cars.length} vehicles`}
                </p>
              </div>
              <Link
                href="/customer/bookings"
                className={`flex h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 max-sm:w-full ${focusRing}`}
              >
                Book a service
              </Link>
            </div>

            <div role="group" aria-label="Show services" className="mt-5 flex flex-wrap gap-2">
              {["All", ...historyStatuses].map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                  className={`h-11 cursor-pointer rounded-lg border px-3.5 text-sm transition-colors sm:px-4 ${
                    filter === name
                      ? "border-brand bg-brand font-semibold text-black"
                      : "border-card-line bg-control font-medium hover:bg-control-hover"
                  } ${focusRing}`}
                >
                  {name}
                </button>
              ))}
            </div>

            {shown.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {shown.map((service) => (
                  <Service key={service.id} service={service} showCar={cars.length > 1} />
                ))}
              </ul>
            ) : (
              <p className="mt-5 rounded-lg bg-control px-4 py-5 text-sm text-ink-muted">
                {filter === "All"
                  ? "No services yet. They will show here once you book or bring in your car."
                  : `No ${filter.toLowerCase()} services.`}
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line pt-4 text-sm text-ink-muted">
              <p>
                Total spent this year:{" "}
                <span className="font-semibold text-ink">{formatPesos(history.spentThisYear)}</span>
              </p>
              {shown.length > 0 && <p className="italic">Showing records for {getYears(shown)}</p>}
            </div>
          </section>
        )}
      </main>

      <CustomerChat ref={chatRef} user={user} advisor={advisor} bills={bills} />
    </div>
  );
}

// The whole row opens the bill, or the bookings page for an upcoming service.
function Service({ service, showCar }) {
  const { href, name, moreCount, status, date, time, odometer, car, price } = service;

  return (
    <li>
      <Link
        href={href}
        className={`flex items-center gap-3 rounded-xl border border-card-line bg-control px-4 py-3.5 transition-colors hover:bg-control-hover sm:gap-5 ${focusRing}`}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 max-sm:w-full">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <h3 className="min-w-0 font-semibold wrap-break-word">
                {name}
                {moreCount > 0 && (
                  <span className="font-normal text-ink-muted"> + {moreCount} more</span>
                )}
              </h3>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase ${badgeColors[status]}`}
              >
                {status}
              </span>
            </div>
            <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
              <li>{formatDate(date)}</li>
              {odometer && <li>{formatOdometer(odometer)}</li>}
              {showCar && <li className="min-w-0 wrap-break-word">{car}</li>}
              <li className="flex min-w-0 items-center gap-1.5">
                <Icon path="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                <span className="min-w-0 wrap-break-word">
                  Jongbet’s Auto Repair Shop{shop.address && `, ${shop.address}`}
                </span>
              </li>
            </ul>
          </div>

          <p className="flex items-baseline gap-2 sm:ml-auto sm:block sm:text-right">
            {time || price ? (
              <>
                <span className="text-[11px] font-medium tracking-wide text-ink-muted uppercase sm:block">
                  {time ? "Time" : price.label}
                </span>{" "}
                <span className="font-semibold">{time ?? formatPesos(price.amount)}</span>
              </>
            ) : (
              <span className="text-sm text-ink-muted">No price yet</span>
            )}
          </p>
        </div>
        <Icon path="m9 5 7 7-7 7" />
      </Link>
    </li>
  );
}

function Icon({ path }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0 text-ink-muted"
    >
      <path d={path} />
    </svg>
  );
}
