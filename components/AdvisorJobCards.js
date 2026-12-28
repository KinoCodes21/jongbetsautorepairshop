"use client";

import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";
import {
  Icon,
  Priority,
  Select,
  StatusPill,
  card,
  field,
  focusRing,
  plainButton,
  yellowButton,
} from "@/components/JobCardParts";
import JobCardPrint from "@/components/JobCardPrint";
import {
  formatDate,
  formatJobNumber,
  includesText,
  jobStatuses,
  priorities,
  useJobCards,
} from "@/lib/jobCards";

const pageSize = 8;
const noFilters = { search: "", status: "", priority: "", from: "", to: "" };

const statCards = [
  { label: "Pending Jobs", status: "Pending", icon: "clock", color: "text-ink-soft" },
  {
    label: "In Progress",
    status: "In Progress",
    icon: "wrench",
    color: "text-blue-400 in-data-[theme=light]:text-blue-700",
  },
  {
    label: "Waiting for Parts",
    status: "Waiting for Parts",
    icon: "package",
    color: "text-yellow-400 in-data-[theme=light]:text-yellow-700",
  },
  {
    label: "For Inspection",
    status: "For Inspection",
    icon: "eye",
    color: "text-purple-400 in-data-[theme=light]:text-purple-700",
  },
  {
    label: "Completed Jobs",
    status: "Completed",
    icon: "circleCheck",
    color: "text-green-400 in-data-[theme=light]:text-green-700",
  },
];

export default function AdvisorJobCards({ user }) {
  const savedJobCards = useJobCards();
  const [topSearch, setTopSearch] = useState("");
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [printing, setPrinting] = useState(null);

  const jobCards = savedJobCards ?? [];
  const matches = jobCards.filter(
    (job) =>
      includesText([job.customerName, job.plate], topSearch) &&
      includesText([formatJobNumber(job.id), job.customerName, job.plate], filters.search) &&
      (!filters.status || job.status === filters.status) &&
      (!filters.priority || job.priority === filters.priority) &&
      (!filters.from || job.dateCreated >= filters.from) &&
      (!filters.to || job.dateCreated <= filters.to),
  );
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * pageSize;
  const visible = matches.slice(firstIndex, firstIndex + pageSize);

  function changeFilters(newFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  function print(job) {
    // The job card must be on the page before the print window opens.
    flushSync(() => setPrinting(job));
    window.print();
  }

  return (
    <>
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7 print:hidden">
        <AdvisorTopBar
          title="Job Cards"
          user={user}
          search={topSearch}
          onSearch={(text) => {
            setTopSearch(text);
            setPage(1);
          }}
        />

        <Stats jobCards={jobCards} />

        <section className={`mt-5 ${card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <h2 className="font-semibold">Job Card Records</h2>
            <Link href="/service-advisor/job-cards/new" className={yellowButton}>
              <Icon name="plus" />
              Create New Job Card
            </Link>
          </div>

          <Filters filters={filters} onChange={changeFilters} />

          <JobCardsTable jobCards={visible} onPrint={print} />

          <p
            role="status"
            className={
              matches.length === 0 ? "px-5 py-16 text-center text-sm text-ink-muted" : "sr-only"
            }
          >
            {savedJobCards === null
              ? "Loading job cards"
              : matches.length === 0 &&
                (jobCards.length === 0
                  ? "No job cards yet"
                  : "No job cards match your search or filters")}
          </p>

          {matches.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
              <p className="text-ink-muted">
                {firstIndex + 1} to {firstIndex + visible.length} of {matches.length} job card
                {matches.length === 1 ? "" : "s"}
              </p>
              <Pages current={currentPage} count={pageCount} onChange={setPage} />
            </div>
          )}
        </section>

        <p className="mt-4 pr-16 text-sm text-ink-muted">
          Test mode: job cards are saved in this browser only.
        </p>

        <AdvisorChat />
      </main>

      {printing && <JobCardPrint job={printing} />}
    </>
  );
}

function Stats({ jobCards }) {
  const count = (status) => jobCards.filter((job) => job.status === status).length;
  const percent = (amount) =>
    jobCards.length === 0 ? 0 : Math.round((amount / jobCards.length) * 100);

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 min-[87.5rem]:grid-cols-6">
      <StatCard
        label="Total Job Cards"
        value={jobCards.length}
        note={`${count("Cancelled")} cancelled`}
        icon="file"
        color="text-orange-400 in-data-[theme=light]:text-orange-700"
      />
      {statCards.map(({ label, status, icon, color }) => (
        <StatCard
          key={label}
          label={label}
          value={count(status)}
          note={`${percent(count(status))}% of total`}
          icon={icon}
          color={color}
        />
      ))}
    </div>
  );
}

function StatCard({ label, value, note, icon, color }) {
  return (
    <section className={`flex flex-col px-4 py-3.5 ${card}`}>
      <div className="flex items-center justify-between">
        <Icon name={icon} className={`size-5 ${color}`} />
        <p className="text-2xl font-bold">{value}</p>
      </div>
      <h2 className="mt-2 text-sm font-semibold">{label}</h2>
      <p className="mt-0.5 text-xs text-ink-muted">{note}</p>
    </section>
  );
}

function Filters({ filters, onChange }) {
  const set = (name) => (event) => onChange({ ...filters, [name]: event.target.value });
  const label = "min-w-0 text-xs text-ink-soft";

  return (
    <div className="grid grid-cols-2 items-end gap-3 px-5 pt-4 pb-5 lg:grid-cols-4 min-[87.5rem]:grid-cols-[minmax(0,1fr)_11rem_8.5rem_9.5rem_9.5rem_auto]">
      <label className={`col-span-2 min-[87.5rem]:col-span-1 ${label}`}>
        Search
        <span className="relative mt-1.5 block">
          <Icon
            name="search"
            className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={filters.search}
            onChange={set("search")}
            placeholder="Job card no., customer or plate"
            className={`h-11 ${field} pl-10`}
          />
        </span>
      </label>
      <label className={label}>
        Status
        <span className="mt-1.5 block">
          <Select
            value={filters.status}
            onChange={set("status")}
            options={jobStatuses}
            emptyOption="All statuses"
          />
        </span>
      </label>
      <label className={label}>
        Priority
        <span className="mt-1.5 block">
          <Select
            value={filters.priority}
            onChange={set("priority")}
            options={priorities}
            emptyOption="All"
          />
        </span>
      </label>
      <label className={label}>
        Created from
        <input
          type="date"
          value={filters.from}
          max={filters.to}
          onChange={set("from")}
          className={`mt-1.5 h-11 ${field}`}
        />
      </label>
      <label className={label}>
        Created to
        <input
          type="date"
          value={filters.to}
          min={filters.from}
          onChange={set("to")}
          className={`mt-1.5 h-11 ${field}`}
        />
      </label>
      <button type="button" onClick={() => onChange(noFilters)} className={plainButton}>
        Clear
      </button>
    </div>
  );
}

function JobCardsTable({ jobCards, onPrint }) {
  const heading = "px-2 py-3 font-medium whitespace-nowrap";
  const cell = "px-2 py-3";

  return (
    <div className="relative overflow-x-auto border-t border-line">
      <table className="w-full min-w-[68rem] text-left text-[13px]">
        <thead className="text-xs text-ink-muted">
          <tr className="border-b border-line">
            <th scope="col" className={`${heading} pl-5`}>Job Card No.</th>
            <th scope="col" className={heading}>Customer</th>
            <th scope="col" className={heading}>Vehicle</th>
            <th scope="col" className={heading}>Plate Number</th>
            <th scope="col" className={heading}>Service Type</th>
            <th scope="col" className={heading}>Assigned Technician</th>
            <th scope="col" className={heading}>Date Created</th>
            <th scope="col" className={heading}>Priority</th>
            <th scope="col" className={heading}>Status</th>
            <th scope="col" className={`${heading} pr-5 text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobCards.map((job) => {
            const number = formatJobNumber(job.id);
            const viewHref = `/service-advisor/job-cards/view?id=${number}`;
            const editHref = `/service-advisor/job-cards/edit?id=${number}`;
            return (
              <tr
                key={job.id}
                className="border-b border-line transition-colors hover:bg-control-hover/50"
              >
                <td className={`${cell} pl-5`}>
                  <Link
                    href={viewHref}
                    className={`rounded-sm font-semibold whitespace-nowrap text-accent underline underline-offset-3 ${focusRing}`}
                  >
                    {number}
                  </Link>
                </td>
                <td className={`${cell} max-w-36 wrap-break-word`}>{job.customerName}</td>
                <td className={`${cell} max-w-36 wrap-break-word`}>
                  {job.vehicleMake} {job.vehicleModel}
                </td>
                <td className={`${cell} font-semibold whitespace-nowrap`}>{job.plate}</td>
                <td className={cell}>{job.serviceType}</td>
                <td className={`${cell} max-w-40 wrap-break-word`}>{getTechnicians(job.tasks)}</td>
                <td className={`${cell} whitespace-nowrap`}>{formatDate(job.dateCreated)}</td>
                <td className={cell}>
                  <Priority priority={job.priority} />
                </td>
                <td className={cell}>
                  <StatusPill status={job.status} />
                </td>
                <td className={`${cell} pr-3`}>
                  <div className="flex justify-end">
                    <ActionLink href={viewHref} label={`View ${number}`} icon="eye" />
                    <ActionLink href={editHref} label={`Edit ${number}`} icon="edit" />
                    <button
                      type="button"
                      aria-label={`Print ${number}`}
                      title="Print"
                      onClick={() => onPrint(job)}
                      className={actionButton}
                    >
                      <Icon name="print" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const actionButton = `flex size-9 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-control-hover hover:text-ink ${focusRing}`;

function ActionLink({ href, label, icon }) {
  return (
    <Link href={href} aria-label={label} title={label.split(" ")[0]} className={actionButton}>
      <Icon name={icon} />
    </Link>
  );
}

function Pages({ current, count, onChange }) {
  // At most five page numbers, around the current one.
  const first = Math.max(1, Math.min(current - 2, count - 4));
  const numbers = Array.from({ length: Math.min(5, count) }, (_, index) => first + index);

  return (
    <nav aria-label="Pages" className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={current === 1}
        onClick={() => onChange(current - 1)}
        className={plainButton}
      >
        Previous
      </button>
      {numbers.map((number) => (
        <button
          key={number}
          type="button"
          aria-label={`Page ${number}`}
          aria-current={number === current ? "page" : undefined}
          onClick={() => onChange(number)}
          className={number === current ? yellowButton : plainButton}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        disabled={current === count}
        onClick={() => onChange(current + 1)}
        className={plainButton}
      >
        Next
      </button>
    </nav>
  );
}

// "Full Name", or "Full Name +1" when more technicians share the job.
function getTechnicians(tasks) {
  const names = [...new Set(tasks.map(({ technician }) => technician).filter(Boolean))];
  if (names.length === 0) return "—";
  return names.length === 1 ? names[0] : `${names[0]} +${names.length - 1}`;
}
