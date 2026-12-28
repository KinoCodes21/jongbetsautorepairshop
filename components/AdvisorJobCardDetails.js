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
  focusRing,
  plainButton,
  yellowButton,
} from "@/components/JobCardParts";
import JobCardPrint from "@/components/JobCardPrint";
import {
  formatDate,
  formatJobNumber,
  formatMoney,
  formatPhone,
  getSubtotal,
  getTotals,
  includesText,
  jobStatuses,
  progressSteps,
  updateJobCard,
  useJobCards,
} from "@/lib/jobCards";

const jobCardsPath = "/service-advisor/job-cards";

export default function AdvisorJobCardDetails({ user, id }) {
  const jobCards = useJobCards();
  const [search, setSearch] = useState("");
  const [showPdfHelp, setShowPdfHelp] = useState(false);

  const job = jobCards?.find((jobCard) => jobCard.id === id);

  function downloadPdf() {
    // The help must be on the page before the print window opens.
    flushSync(() => setShowPdfHelp(true));
    window.print();
  }

  return (
    <>
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7 print:hidden">
        <AdvisorTopBar title="Job Card" user={user} search={search} onSearch={setSearch} />

        {search.trim() && (
          <SearchResults
            jobCards={(jobCards ?? []).filter(({ customerName, plate }) =>
              includesText([customerName, plate], search),
            )}
            onPick={() => setSearch("")}
          />
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={jobCardsPath} className={plainButton}>
            <Icon name="back" />
            Job Cards
          </Link>
          {job && (
            <>
              <h2 className="text-xl font-bold">{formatJobNumber(job.id)}</h2>
              <StatusPill status={job.status} />
              <div className="flex flex-wrap gap-2.5 sm:ml-auto">
                <Link href={`${jobCardsPath}/edit?id=${formatJobNumber(job.id)}`} className={plainButton}>
                  <Icon name="edit" />
                  Edit
                </Link>
                <button type="button" onClick={() => window.print()} className={plainButton}>
                  <Icon name="print" />
                  Print Job Card
                </button>
                <button type="button" onClick={downloadPdf} className={yellowButton}>
                  <Icon name="download" />
                  Download PDF
                </button>
              </div>
            </>
          )}
        </div>
        <p role="status" className={showPdfHelp ? "mt-3 text-sm text-ink-soft sm:text-right" : ""}>
          {showPdfHelp && "In the print window, choose “Save as PDF” as the printer."}
        </p>

        {job ? (
          <div className="mt-5 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <JobDetails job={job} />
            <div className="grid gap-3.5 sm:grid-cols-2 max-xl:-order-1 xl:sticky xl:top-5 xl:grid-cols-1">
              <RepairProgress key={`${job.id} ${job.status}`} job={job} />
              <CostSummary job={job} />
            </div>
          </div>
        ) : (
          <p role="status" className="py-16 text-center text-sm text-ink-muted">
            {jobCards ? "This job card isn’t saved in this browser." : "Loading job card"}
          </p>
        )}

        <AdvisorChat />
      </main>

      {job && <JobCardPrint job={job} />}
    </>
  );
}

function JobDetails({ job }) {
  return (
    <div className="min-w-0 divide-y divide-line *:py-6 *:first:pt-0">
      <section>
        <SectionTitle>Job Overview</SectionTitle>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <Detail label="Job Card Number">{formatJobNumber(job.id)}</Detail>
          <Detail label="Date Created">{formatDate(job.dateCreated)}</Detail>
          <Detail label="Service Type">{job.serviceType}</Detail>
          <Detail label="Job Priority">
            <Priority priority={job.priority} />
          </Detail>
          <Detail label="Job Status">
            <StatusPill status={job.status} />
          </Detail>
        </dl>
      </section>

      <section>
        <SectionTitle>Customer and Vehicle</SectionTitle>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h4 className="mb-3 text-sm font-semibold">Customer</h4>
            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Name">{job.customerName}</Detail>
              <Detail label="Contact Number">{formatPhone(job.contactNumber)}</Detail>
              <Detail label="Address">{job.address}</Detail>
            </dl>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold">Vehicle</h4>
            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Vehicle">
                {job.vehicleMake} {job.vehicleModel}
              </Detail>
              <Detail label="Plate Number">{job.plate}</Detail>
              <Detail label="Color">{job.color}</Detail>
              <Detail label="Mileage">
                {job.mileage && `${Number(job.mileage).toLocaleString("en-US")} km`}
              </Detail>
              <Detail label="Transmission">{job.transmission}</Detail>
            </dl>
          </div>
        </div>
      </section>

      <section>
        <SectionTitle>Complaint and Inspection</SectionTitle>
        <div className="grid gap-5 md:grid-cols-2">
          <Note title="Customer complaint" className="md:col-span-2">
            {[job.problem, job.description].filter(Boolean).join("\n")}
          </Note>
          <Note title="Initial inspection">{job.initialInspection}</Note>
          <Note title="Technician findings">{job.technicianFindings}</Note>
        </div>
      </section>

      <section>
        <SectionTitle>Repair Tasks</SectionTitle>
        <Table
          columns={["Task", "Technician", "Team Leader", "Status", "Labor cost"]}
          numberColumns={[4]}
          emptyText="No repair tasks yet"
          rows={job.tasks.map((task) => ({
            id: task.id,
            cells: [
              task.name,
              task.technician || "—",
              task.teamLeader || "—",
              task.status,
              formatMoney(task.laborCost),
            ],
          }))}
        />
      </section>

      <section>
        <SectionTitle>Parts Used</SectionTitle>
        <Table
          columns={["Part", "Part number", "Quantity", "Unit price", "Subtotal"]}
          numberColumns={[2, 3, 4]}
          emptyText="No parts yet"
          rows={job.parts.map((part) => ({
            id: part.id,
            cells: [
              part.name,
              part.partNumber || "—",
              part.quantity,
              formatMoney(part.unitPrice),
              formatMoney(getSubtotal(part)),
            ],
          }))}
        />
      </section>

      <section>
        <SectionTitle>Final Inspection</SectionTitle>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Inspection Result">
            <StatusPill status={job.inspectionResult} />
          </Detail>
          <Detail label="Customer Approval">
            <StatusPill status={job.customerApproval} />
          </Detail>
        </dl>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Note title="Inspection findings">{job.teamLeaderInspection}</Note>
          <Note title="Additional recommendations">{job.recommendations}</Note>
        </div>
        <p className="mt-5 text-sm text-ink-muted">
          Only the Team Leader can record the final inspection.
        </p>
      </section>
    </div>
  );
}

function RepairProgress({ job }) {
  const [status, setStatus] = useState(job.status);
  const currentIndex = progressSteps.indexOf(job.status);

  return (
    <section className={`p-5 ${card}`}>
      <h3 className="font-semibold">Repair Progress</h3>
      {job.status === "Cancelled" && (
        <p className="mt-3 text-sm text-ink-soft">
          Cancelled on {formatDate(job.statusDates.Cancelled)}
        </p>
      )}
      <ol className="mt-4">
        {progressSteps.map((step, index) => {
          const date = job.statusDates[step];
          const isCurrent = index === currentIndex;
          const isDone = Boolean(date) && (!isCurrent || step === "Completed");
          const isLast = index === progressSteps.length - 1;
          let note = "Not started";
          if (date) note = formatDate(date);
          else if (index < currentIndex) note = "Skipped";

          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className={`relative flex gap-3 ${isLast ? "" : "pb-4"}`}
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-6 bottom-0 left-[11px] w-0.5 ${
                    index < currentIndex ? "bg-green-500" : "bg-card-line"
                  }`}
                />
              )}
              <span
                aria-hidden="true"
                className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                  isDone
                    ? "bg-green-500 text-black"
                    : isCurrent
                      ? "bg-blue-400"
                      : "border-2 border-card-line"
                }`}
              >
                {isDone && <Icon name="check" />}
                {isCurrent && !isDone && <span className="size-2 rounded-full bg-black" />}
              </span>
              <div className="text-sm">
                <p className={isCurrent ? "font-semibold" : ""}>{step}</p>
                <p className="text-xs text-ink-muted">{note}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <label className="mt-5 block text-xs text-ink-soft">
        Job status
        <span className="mt-1.5 block">
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={jobStatuses}
          />
        </span>
      </label>
      <button
        type="button"
        disabled={status === job.status}
        onClick={() => updateJobCard(job.id, { status })}
        className={`mt-3 w-full disabled:pointer-events-none disabled:opacity-50 ${yellowButton}`}
      >
        Update Status
      </button>
    </section>
  );
}

function CostSummary({ job }) {
  const totals = getTotals(job);
  return (
    <section className={`self-start p-5 ${card}`}>
      <h3 className="font-semibold">Cost Summary</h3>
      <dl className="mt-3 text-sm">
        <Cost label="Total Labor Cost" amount={totals.labor} />
        <Cost label="Total Parts Cost" amount={totals.parts} />
        <Cost label="Additional Charges" amount={totals.additional} />
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-3 font-bold">
          <dt>Grand Total</dt>
          <dd className="text-lg">{formatMoney(totals.total)}</dd>
        </div>
      </dl>
    </section>
  );
}

function Cost({ label, amount }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-ink-muted">{label}</dt>
      <dd>{formatMoney(amount)}</dd>
    </div>
  );
}

function SectionTitle({ children }) {
  return <h3 className="mb-4 font-semibold">{children}</h3>;
}

function Detail({ label, children }) {
  return (
    <div className="min-w-0 text-sm">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-1 font-medium wrap-break-word">{children || "—"}</dd>
    </div>
  );
}

function Note({ title, className = "", children }) {
  return (
    <div className={`min-w-0 text-sm ${className}`}>
      <h4 className="font-semibold">{title}</h4>
      <p className="mt-1.5 whitespace-pre-line wrap-break-word text-ink-soft">
        {children || "Nothing recorded yet"}
      </p>
    </div>
  );
}

// numberColumns are the positions of the columns lined up on the right.
function Table({ columns, numberColumns, rows, emptyText }) {
  const align = (index) => (numberColumns.includes(index) ? "text-right" : "");

  if (rows.length === 0) return <p className="text-sm text-ink-muted">{emptyText}</p>;
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="text-xs text-ink-muted">
          <tr className="border-y border-line">
            {columns.map((column, index) => (
              <th key={column} scope="col" className={`px-2 py-2.5 font-medium ${align(index)}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id} className="border-b border-line last:border-0">
              {cells.map((cell, index) => (
                <td key={columns[index]} className={`px-2 py-2.5 ${align(index)}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Job cards that match the search at the top.
function SearchResults({ jobCards, onPick }) {
  if (jobCards.length === 0) {
    return (
      <p role="status" className={`mt-5 px-4 py-3 text-sm text-ink-muted ${card}`}>
        No job card matches your search
      </p>
    );
  }

  return (
    <ul aria-label="Search results" className={`mt-5 max-h-60 overflow-y-auto p-1.5 ${card}`}>
      {jobCards.map((job) => (
        <li key={job.id}>
          <Link
            href={`${jobCardsPath}/view?id=${formatJobNumber(job.id)}`}
            onClick={onPick}
            className={`block rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-control-hover ${focusRing}`}
          >
            <span className="font-semibold">{formatJobNumber(job.id)}</span>
            <span className="text-ink-muted">
              {" "}
              · {job.customerName} · {job.vehicleMake} {job.vehicleModel} · {job.plate}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
