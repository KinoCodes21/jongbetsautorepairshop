"use client";

import { useState } from "react";
import { formatJobNumber, includesText } from "@/lib/jobCards";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const box = "rounded-lg border border-card-line/60 bg-control";
const popup =
  "absolute z-30 rounded-xl border border-card-line bg-page-from p-1.5 text-sm shadow-xl shadow-black/40";
const popupItem = `w-full cursor-pointer rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-control-hover ${focusRing}`;

// The search, About Us, notifications and profile row at the top of the
// customer pages. notifications looks like [{ id, text, onOpen }], and onOpen
// gets the bell button.
export default function CustomerTopBar({ user, jobs, onSelectJob, notifications }) {
  return (
    <header className="flex flex-wrap items-center gap-2.5 border-b border-line px-4 py-3 sm:px-7 lg:min-h-20">
      <JobSearch jobs={jobs} onSelectJob={onSelectJob} />

      <div className="ml-auto flex items-center gap-2.5">
        {/* TODO: link to the About Us page once it exists. */}
        <span
          aria-disabled="true"
          title="Coming soon"
          className={`flex h-11 items-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap ${box}`}
        >
          <Icon path="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.5v.5" />
          About Us
        </span>
        <Notifications notifications={notifications} />
        <div className={`flex h-11 items-center gap-3 px-1.5 sm:pl-3 ${box}`}>
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold whitespace-nowrap">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[11px] text-ink-muted">{user.role}</p>
          </div>
          {/* TODO: show the customer's photo. */}
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-zinc-600 text-xs font-semibold text-white"
          >
            {user.firstName[0]}
            {user.lastName[0]}
          </span>
        </div>
      </div>
    </header>
  );
}

function JobSearch({ jobs, onSelectJob }) {
  const [search, setSearch] = useState("");
  const matches = jobs.filter((job) =>
    includesText(
      [
        formatJobNumber(job.id),
        job.plate,
        `${job.vehicleMake} ${job.vehicleModel}`,
        job.serviceType,
        ...job.tasks.map(({ name }) => name),
      ],
      search,
    ),
  );

  return (
    <div
      onKeyDown={(event) => event.key === "Escape" && setSearch("")}
      className="relative order-last w-full md:order-none md:w-auto md:max-w-xl md:flex-1"
    >
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        aria-label="Search services or job cards"
        placeholder="Search services or job cards"
        autoComplete="off"
        className={`h-11 w-full px-4 text-base placeholder:text-ink-muted sm:text-sm ${box} ${focusRing}`}
      />
      {search.trim() && (
        <div className={`top-full right-0 left-0 mt-2 max-h-80 overflow-y-auto ${popup}`}>
          {matches.length > 0 ? (
            <ul>
              {matches.map((job) => (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectJob(job.id);
                      setSearch("");
                    }}
                    className={popupItem}
                  >
                    <span className="block font-semibold">
                      {formatJobNumber(job.id)} · {job.vehicleMake} {job.vehicleModel}
                    </span>
                    <span className="block text-xs text-ink-muted">
                      {job.plate} · {job.serviceType}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-3 py-2.5 text-ink-muted">
              Nothing matches your search
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Notifications({ notifications }) {
  const [isOpen, setIsOpen] = useState(false);
  const count = notifications.length;

  function closeWhenLeaving(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div
      onBlur={closeWhenLeaving}
      onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
      className="relative"
    >
      <button
        type="button"
        aria-label={`Notifications, ${count} new`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 px-2.5 transition-colors hover:bg-control-hover ${box} ${focusRing}`}
      >
        <Icon path="M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 21h4" />
        {count > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-black">
            {count}
          </span>
        )}
      </button>
      {isOpen && (
        // tabIndex lets a click on the text keep the list open.
        <div tabIndex={-1} className={`top-full right-0 mt-2 w-64 outline-none ${popup}`}>
          {count > 0 ? (
            <ul>
              {notifications.map(({ id, text, onOpen }) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={(event) => {
                      const bell = event.currentTarget.closest(".relative").firstElementChild;
                      setIsOpen(false);
                      onOpen(bell);
                    }}
                    className={popupItem}
                  >
                    {text}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-2.5 text-ink-muted">No notifications</p>
          )}
        </div>
      )}
    </div>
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
      className="size-4 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
