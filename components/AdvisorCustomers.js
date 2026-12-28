"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const card = "rounded-2xl border border-card-line bg-card";

export default function AdvisorCustomers({ user, customers }) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const detailsRef = useRef(null);
  const chatRef = useRef(null);

  const matches = customers.filter(({ name, plate }) => includesText([name, plate], search));
  // Until the advisor picks someone in the list, show the first customer.
  const selected = matches.find(({ id }) => id === selectedId) ?? matches[0];

  function selectCustomer(id) {
    setSelectedId(id);
    // On small screens the details are below the list. This does nothing when
    // they are already in view.
    detailsRef.current.scrollIntoView({ block: "nearest" });
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7">
      <AdvisorTopBar title="Customers" user={user} search={search} onSearch={setSearch} />

      <div className="mt-6 grid items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <section className={`min-w-0 p-5 ${card}`}>
          <h2 className="font-semibold">Customer records</h2>
          <CustomersTable
            customers={matches}
            selectedId={selected?.id}
            onSelect={selectCustomer}
          />
          <p
            role="status"
            className={
              matches.length === 0 ? "px-2 py-16 text-center text-sm text-ink-muted" : "sr-only"
            }
          >
            {matches.length === 0 &&
              (customers.length === 0 ? "No customers yet" : "No customers match your search")}
          </p>
        </section>

        <CustomerDetails
          ref={detailsRef}
          customer={selected}
          onMessage={(event) => chatRef.current.openChat(selected.name, event.currentTarget)}
        />
      </div>

      <AdvisorChat ref={chatRef} />
    </main>
  );
}

function CustomersTable({ customers, selectedId, onSelect }) {
  return (
    <div className="relative mt-2 overflow-x-auto">
      <table className="w-full min-w-[36rem] table-fixed text-left text-sm">
        <thead className="text-ink-soft">
          <tr className="border-b border-line">
            <th scope="col" className="w-[26%] px-2 py-3 font-semibold">Name</th>
            <th scope="col" className="w-[32%] px-2 py-3 font-semibold">Vehicle</th>
            <th scope="col" className="w-[20%] px-2 py-3 font-semibold">Plate</th>
            <th scope="col" className="w-[22%] px-2 py-3 font-semibold">Last visit</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(({ id, name, vehicle, plate, history }) => (
            <tr
              key={id}
              className={`relative border-b border-line transition-colors ${
                id === selectedId ? "bg-brand/15" : "hover:bg-control-hover/50"
              }`}
            >
              <td className="px-2 py-3 font-semibold wrap-break-word">
                {/* after:inset-0 makes the whole row clickable. */}
                <button
                  type="button"
                  aria-pressed={id === selectedId}
                  onClick={() => onSelect(id)}
                  className={`max-w-full cursor-pointer rounded-sm text-left after:absolute after:inset-0 ${focusRing}`}
                >
                  {name}
                </button>
              </td>
              <td className="px-2 py-3 wrap-break-word">{vehicle}</td>
              <td className="px-2 py-3 font-mono">{plate}</td>
              <td className="px-2 py-3">
                {history.length > 0
                  ? formatDate(history[0].date, { month: "short", day: "numeric", year: "numeric" })
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CustomerDetails({ ref, customer, onMessage }) {
  return (
    <section
      ref={ref}
      aria-labelledby="customer-details"
      className={`scroll-my-5 p-5 xl:sticky xl:top-5 ${card}`}
    >
      <h2 id="customer-details" className="font-semibold wrap-break-word">
        {customer?.name ?? "Customer details"}
      </h2>
      <dl className="mt-2 text-sm">
        <Detail label="Contact">{customer?.phone}</Detail>
        <Detail label="Email">{customer?.email}</Detail>
        <Detail label="Vehicle">
          {customer && (
            <>
              {customer.vehicle} · <span className="font-mono">{customer.plate}</span>
            </>
          )}
        </Detail>
      </dl>

      <h3 className="mt-4 text-sm font-semibold">Service history</h3>
      {customer?.history.length > 0 ? (
        <dl className="mt-1 text-sm">
          {customer.history.map(({ id, date, service }) => (
            <Detail key={id} label={formatDate(date, { month: "short", year: "numeric" })}>
              {service}
            </Detail>
          ))}
        </dl>
      ) : (
        <p className="border-b border-line py-3 text-sm text-ink-muted">No visits yet</p>
      )}

      <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
        <Link
          href={
            customer
              ? `/service-advisor/job-cards/new?plate=${encodeURIComponent(customer.plate)}`
              : "/service-advisor/job-cards/new"
          }
          className={`flex h-10.5 items-center rounded-full bg-brand px-5 font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`}
        >
          New job card
        </Link>
        <button
          type="button"
          disabled={!customer}
          onClick={onMessage}
          className={`h-10.5 cursor-pointer rounded-full border border-ink-muted px-5 transition-colors hover:bg-control-hover disabled:pointer-events-none disabled:opacity-50 ${focusRing}`}
        >
          Message
        </button>
      </div>
    </section>
  );
}

function Detail({ label, children }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3">
      <dt className="shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-right wrap-break-word">{children || "—"}</dd>
    </div>
  );
}

// Spaces are ignored so "KAD1375" finds "KAD 1375".
function includesText(texts, search) {
  const simplify = (text) => text.toLowerCase().replaceAll(" ", "");
  return texts.some((text) => simplify(text).includes(simplify(search)));
}

// Dates are "2026-12-24" text. Reading and writing them as UTC keeps the day
// the same in every time zone.
function formatDate(date, options) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(date));
}
