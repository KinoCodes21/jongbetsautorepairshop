"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";
import { Icon, Select, card, field, focusRing } from "@/components/JobCardParts";
import ReceiptPrint from "@/components/ReceiptPrint";
import {
  approvalStatuses,
  formatDateTime,
  getBill,
  paymentMethods,
  paymentStatuses,
  recordApproval,
  recordPayment,
  sendEstimate,
  useBillingRecords,
} from "@/lib/billing";
import { formatJobNumber, formatMoney, getToday, includesText, useJobCards } from "@/lib/jobCards";

const yellowPill = `h-10.5 cursor-pointer rounded-full bg-brand px-5 font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 disabled:pointer-events-none disabled:opacity-50 ${focusRing}`;
const plainPill = `h-10.5 cursor-pointer rounded-full border border-ink-muted px-5 transition-colors hover:bg-control-hover disabled:pointer-events-none disabled:opacity-50 ${focusRing}`;
const noFilters = { approval: "", payment: "" };

export default function AdvisorBilling({ user }) {
  const savedJobCards = useJobCards();
  const records = useBillingRecords();
  const [topSearch, setTopSearch] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(noFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const detailsRef = useRef(null);
  const chatRef = useRef(null);

  // Cancelled jobs are left out, unless the customer already paid something.
  const bills = (savedJobCards ?? [])
    .map((job) => getBill(job, records[job.id]))
    .filter(({ job, paid }) => job.status !== "Cancelled" || paid > 0);
  const matches = bills.filter(
    ({ job, approvalStatus, paymentStatus }) =>
      includesText([job.plate, job.customerName], topSearch) &&
      includesText([job.plate, job.customerName], search) &&
      (!filters.approval || approvalStatus === filters.approval) &&
      (!filters.payment || paymentStatus === filters.payment),
  );
  const groups = groupByDate(matches);
  // A picked bill stays open when an action moves it out of the filter. Until
  // the advisor picks one, show the first in the list.
  const selected = bills.find(({ job }) => job.id === selectedId) ?? groups[0]?.bills[0];
  const filterCount = Object.values(filters).filter(Boolean).length;

  function selectBill(id) {
    setSelectedId(id);
    // On small screens the estimate is below the list. This does nothing when
    // it is already in view.
    detailsRef.current.scrollIntoView({ block: "nearest" });
  }

  return (
    <>
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7 print:hidden">
        <AdvisorTopBar
          title="Estimates & Billing"
          user={user}
          search={topSearch}
          onSearch={setTopSearch}
        />

        <div className="mt-6 grid items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
          <section className={`min-w-0 p-5 xl:min-h-[calc(100svh-8rem)] ${card}`}>
            <h2 className="font-semibold">Estimates and payments</h2>

            <div className="mt-3 flex justify-between gap-3">
              <label className="relative w-full max-w-sm">
                <span className="sr-only">Search by plate or customer</span>
                <Icon
                  name="search"
                  className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by plate or customer"
                  className={`h-11 ${field} pl-10`}
                />
              </label>
              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-controls="billing-filters"
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={`flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-card-line bg-control px-4 text-sm font-semibold transition-colors hover:bg-control-hover ${focusRing}`}
              >
                <FilterIcon />
                Filter{filterCount > 0 && ` (${filterCount})`}
              </button>
            </div>

            <div id="billing-filters" hidden={!filtersOpen}>
              <Filters filters={filters} onChange={setFilters} />
            </div>

            <BillsTable groups={groups} selectedId={selected?.job.id} onSelect={selectBill} />

            <p
              role="status"
              className={
                matches.length === 0 ? "px-2 pt-16 text-center text-sm text-ink-muted" : "sr-only"
              }
            >
              {savedJobCards === null
                ? "Loading estimates"
                : matches.length === 0 &&
                  (bills.length === 0
                    ? "No estimates yet. Each job card you create gets one here."
                    : "No estimates match your search or filters")}
            </p>
          </section>

          <section
            ref={detailsRef}
            aria-labelledby="bill-title"
            className={`scroll-my-5 p-5 xl:sticky xl:top-5 ${card}`}
          >
            <BillDetails
              key={selected?.job.id}
              bill={selected}
              // Keeps this bill open when an action moves it out of the filter.
              onAction={() => setSelectedId(selected.job.id)}
              onOpenChat={(event) =>
                chatRef.current.openChat(selected.job.customerName, event.currentTarget)
              }
            />
          </section>
        </div>

        <p className="mt-4 pr-16 text-sm text-ink-muted">
          Test mode: approvals and payments are saved in this browser only.
        </p>

        <AdvisorChat ref={chatRef} />
      </main>

      {selected?.paid > 0 && <ReceiptPrint bill={selected} />}
    </>
  );
}

function Filters({ filters, onChange }) {
  const set = (name) => (event) => onChange({ ...filters, [name]: event.target.value });

  return (
    <div className="mt-3 grid grid-cols-2 items-end gap-3 text-xs text-ink-soft sm:grid-cols-[11rem_11rem_auto] sm:justify-start">
      <label>
        Approval
        <span className="mt-1.5 block">
          <Select
            value={filters.approval}
            onChange={set("approval")}
            options={approvalStatuses}
            emptyOption="All"
          />
        </span>
      </label>
      <label>
        Payment
        <span className="mt-1.5 block">
          <Select
            value={filters.payment}
            onChange={set("payment")}
            options={paymentStatuses}
            emptyOption="All"
          />
        </span>
      </label>
      <button
        type="button"
        onClick={() => onChange(noFilters)}
        className={`h-11 cursor-pointer justify-self-start rounded-lg px-4 text-sm font-semibold transition-colors hover:bg-control-hover ${focusRing}`}
      >
        Clear
      </button>
    </div>
  );
}

function BillsTable({ groups, selectedId, onSelect }) {
  const cell = "px-1 py-3 sm:px-2";

  return (
    <div className="relative mt-2 overflow-x-auto">
      <table className="w-full min-w-[19.5rem] table-fixed text-left text-[13px] sm:text-sm">
        <thead className="text-ink-soft">
          <tr className="border-b border-line">
            <th scope="col" className={`w-[22%] font-semibold sm:w-1/4 ${cell}`}>Plate</th>
            <th scope="col" className={`w-[24%] font-semibold sm:w-1/4 ${cell}`}>Customer</th>
            <th scope="col" className={`w-[26%] font-semibold sm:w-1/4 ${cell}`}>Approval</th>
            <th scope="col" className={`w-[28%] font-semibold sm:w-1/4 ${cell}`}>Payment</th>
          </tr>
        </thead>
        {groups.map(({ label, bills }) => (
          <tbody key={label}>
            <tr className="border-b border-line">
              <th scope="rowgroup" colSpan={4} className="px-1 pt-4 sm:px-2 pb-2 text-[13px] font-medium text-ink-soft">
                {label}
              </th>
            </tr>
            {bills.map(({ job, approvalStatus, paymentStatus }) => (
              <tr
                key={job.id}
                className={`relative border-b border-line transition-colors ${
                  job.id === selectedId ? "bg-brand/15" : "hover:bg-control-hover/50"
                }`}
              >
                <td className={`font-mono ${cell}`}>
                  {/* after:inset-0 makes the whole row clickable. */}
                  <button
                    type="button"
                    aria-pressed={job.id === selectedId}
                    onClick={() => onSelect(job.id)}
                    className={`max-w-full cursor-pointer rounded-sm text-left wrap-break-word after:absolute after:inset-0 ${focusRing}`}
                  >
                    {job.plate}
                  </button>
                </td>
                <td className={`wrap-break-word ${cell}`}>{job.customerName}</td>
                <td className={cell}>
                  <Pill status={approvalStatus} />
                </td>
                <td className={cell}>
                  <Pill status={paymentStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

const pillColors = {
  "Not sent": "bg-brand text-black",
  Waiting: "text-accent ring-1 ring-accent ring-inset",
  Approved: "bg-ready text-ready-ink",
  Declined: "bg-[#5a2633] text-rose-100",
  Unpaid: "bg-ink/12",
  "Partly paid": "text-accent ring-1 ring-accent ring-inset",
  Paid: "bg-ready text-ready-ink",
};

function Pill({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs sm:px-3 leading-5 whitespace-nowrap ${pillColors[status]}`}
    >
      {status}
    </span>
  );
}

function BillDetails({ bill, onAction, onOpenChat }) {
  // "approval", "payment", or null when no form is open.
  const [openForm, setOpenForm] = useState(null);
  const [message, setMessage] = useState("");
  const titleRef = useRef(null);

  function finish(newMessage) {
    onAction();
    setOpenForm(null);
    setMessage(newMessage);
    // The button that was just used is gone, so keep the keyboard focus here.
    titleRef.current.focus({ preventScroll: true });
  }

  function send() {
    sendEstimate(bill);
    finish(`Estimate added to ${bill.job.customerName}’s chat.`);
  }

  const status = bill?.approvalStatus;
  const approval = bill?.approval;
  const canSend = status === "Not sent" || status === "Declined";

  return (
    <>
      <h2 id="bill-title" ref={titleRef} tabIndex={-1} className="font-semibold outline-none">
        Estimate
        {bill && (
          <>
            {" · "}
            <span className="font-mono font-normal">{bill.job.plate}</span>
          </>
        )}
      </h2>

      <dl className="mt-2 text-sm">
        <Detail label="Diagnostic labor">{bill && formatMoney(bill.diagnosticLabor)}</Detail>
        <Detail label="Repair labor">{bill && formatMoney(bill.repairLabor)}</Detail>
        <Detail label="Parts">{bill && formatMoney(bill.parts)}</Detail>
        {bill?.additional > 0 && (
          <Detail label="Additional charges">{formatMoney(bill.additional)}</Detail>
        )}
        <Detail label="Total" isBold>
          {bill && formatMoney(bill.total)}
        </Detail>
        {bill?.paid > 0 && (
          <>
            <Detail label="Paid">{formatMoney(bill.paid)}</Detail>
            <Detail label="Balance">{formatMoney(bill.balance)}</Detail>
          </>
        )}
      </dl>

      <h3 className="mt-4 text-sm font-semibold">Approval record</h3>
      <dl className="mt-1 text-sm">
        <Detail label="Approved by">{bill && (approval?.approvedBy ?? "Waiting")}</Detail>
        <Detail label="Date and time">
          {bill && (approval ? formatDateTime(approval.approvedAt) : "Waiting")}
        </Detail>
        <Detail label="Amount approved">
          {bill && (approval ? formatMoney(approval.amount) : "Waiting")}
        </Detail>
      </dl>

      {bill && (
        <>
          <BillNote bill={bill} />
          <p role="status" className={message ? "mt-3 text-sm text-ink-soft" : "sr-only"}>
            {message}
          </p>

          {openForm === "approval" && status === "Waiting" ? (
            <ApprovalForm
              bill={bill}
              onSave={(approvedBy) => {
                recordApproval(bill, approvedBy);
                finish("Approval recorded.");
              }}
              onCancel={() => finish("")}
            />
          ) : openForm === "payment" && bill.balance > 0 ? (
            <PaymentForm
              bill={bill}
              onSave={(payment) => {
                recordPayment(bill, payment);
                finish("Payment recorded.");
              }}
              onCancel={() => finish("")}
            />
          ) : (
            <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
              {canSend && (
                <button
                  type="button"
                  disabled={bill.total === 0}
                  onClick={send}
                  className={yellowPill}
                >
                  Send estimate
                </button>
              )}
              {status === "Waiting" && (
                <button
                  type="button"
                  onClick={() => setOpenForm("approval")}
                  className={yellowPill}
                >
                  Record approval
                </button>
              )}
              <button
                type="button"
                disabled={bill.balance === 0}
                onClick={() => setOpenForm("payment")}
                className={status === "Approved" && bill.balance > 0 ? yellowPill : plainPill}
              >
                Record payment
              </button>
              <button
                type="button"
                disabled={bill.paid === 0}
                onClick={() => window.print()}
                className={plainPill}
              >
                Print receipt
              </button>
              {status === "Waiting" && (
                <button type="button" onClick={onOpenChat} className={plainPill}>
                  Open chat
                </button>
              )}
            </div>
          )}

          <Link
            href={`/service-advisor/job-cards/view?id=${formatJobNumber(bill.job.id)}`}
            className={`mt-4 inline-block rounded-sm py-1 text-sm text-accent underline underline-offset-3 ${focusRing}`}
          >
            Open job card {formatJobNumber(bill.job.id)}
          </Link>
        </>
      )}
    </>
  );
}

// Explains why an estimate can't be sent yet, or has to be sent again.
function BillNote({ bill }) {
  let note = "";
  if (bill.total === 0) note = "Add the labor and parts prices on the job card first.";
  else if (bill.isOutdated) {
    note = `The total changed after ${formatMoney(bill.sentAmount)} was sent. Send the estimate again.`;
  } else if (bill.approvalStatus === "Waiting") {
    note = `Sent ${formatDateTime(bill.sentAt)}.`;
  }
  return note && <p className="mt-3 text-sm text-ink-soft">{note}</p>;
}

function ApprovalForm({ bill, onSave, onCancel }) {
  const [approvedBy, setApprovedBy] = useState(bill.job.customerName);

  function submit(event) {
    event.preventDefault();
    if (approvedBy.trim()) onSave(approvedBy.trim());
  }

  return (
    <form onSubmit={submit} aria-label="Record approval" className="mt-5">
      <label className="block text-xs text-ink-soft">
        Approved by
        <input
          value={approvedBy}
          onChange={(event) => setApprovedBy(event.target.value)}
          required
          autoFocus
          maxLength={80}
          autoComplete="off"
          className={`mt-1.5 h-11 ${field}`}
        />
      </label>
      <p className="mt-2 text-sm text-ink-soft">
        For {formatMoney(bill.sentAmount)}, with today’s date and time.
      </p>
      <FormButtons label="Save approval" onCancel={onCancel} />
    </form>
  );
}

function PaymentForm({ bill, onSave, onCancel }) {
  const [amount, setAmount] = useState(String(bill.balance));
  const [method, setMethod] = useState(paymentMethods[0]);

  function submit(event) {
    event.preventDefault();
    onSave({ amount: Number(amount), method });
  }

  return (
    <form onSubmit={submit} aria-label="Record payment" className="mt-5">
      <div className="grid grid-cols-2 gap-3 text-xs text-ink-soft">
        <label>
          Amount (₱)
          <input
            type="number"
            inputMode="decimal"
            min="0.01"
            max={bill.balance}
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            autoFocus
            className={`mt-1.5 h-11 ${field}`}
          />
        </label>
        <label>
          Paid with
          <span className="mt-1.5 block">
            <Select
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              options={paymentMethods}
            />
          </span>
        </label>
      </div>
      <FormButtons label="Save payment" onCancel={onCancel} />
    </form>
  );
}

function FormButtons({ label, onCancel }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2.5 text-sm">
      <button type="submit" className={yellowPill}>
        {label}
      </button>
      <button type="button" onClick={onCancel} className={plainPill}>
        Cancel
      </button>
    </div>
  );
}

function Detail({ label, isBold, children }) {
  return (
    <div
      className={`flex justify-between gap-4 border-b border-line py-3 ${isBold ? "font-bold" : ""}`}
    >
      <dt className={`shrink-0 ${isBold ? "" : "text-ink-muted"}`}>{label}</dt>
      <dd className="min-w-0 text-right wrap-break-word">{children || "—"}</dd>
    </div>
  );
}

function FilterIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path d="M3 4h18l-7 9v7l-4-2v-5z" />
    </svg>
  );
}

// Newest first, grouped by the day the job card was created. Weeks start on Sunday.
function groupByDate(bills) {
  if (bills.length === 0) return [];

  const today = getToday();
  const sunday = new Date(today);
  sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay());
  const weekStart = sunday.toISOString().slice(0, 10);
  const monthStart = `${today.slice(0, 7)}-01`;

  const groups = [
    { label: "Today", from: today, bills: [] },
    { label: "This week", from: weekStart, bills: [] },
    { label: "This month", from: monthStart, bills: [] },
    { label: "Earlier", from: "", bills: [] },
  ];
  const sorted = [...bills].sort((a, b) => b.job.dateCreated.localeCompare(a.job.dateCreated));
  for (const bill of sorted) {
    groups.find(({ from }) => bill.job.dateCreated >= from).bills.push(bill);
  }
  return groups.filter((group) => group.bills.length > 0);
}
