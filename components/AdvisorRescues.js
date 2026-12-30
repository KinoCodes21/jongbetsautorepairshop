"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";
import { card, field, focusRing, plainButton, yellowButton } from "@/components/JobCardParts";
import RescueMap from "@/components/RescueMap";
import { formatDateTime } from "@/lib/billing";
import { includesText } from "@/lib/jobCards";
import { getNewRescues, isActive, updateRescue, useRescues } from "@/lib/rescues";

// TEMPORARY design, until the Figma design for this page is ready.
export default function AdvisorRescues({ user }) {
  const savedRescues = useRescues();
  const [search, setSearch] = useState("");
  const pickedId = useSearchParams().get("id");
  const detailsRef = useRef(null);
  const chatRef = useRef(null);

  const isLoaded = savedRescues !== null;
  const rescues = savedRescues ?? [];
  const matches = rescues.filter(({ customer, car }) => includesText([customer, car], search));
  const groups = groupByProgress(matches);
  // Until the advisor picks a request, show the first in the list.
  const selected = rescues.find(({ id }) => id === pickedId) ?? groups[0]?.rescues[0];

  useEffect(() => {
    // On small screens the request is below the list. This does nothing when it
    // is already in view.
    if (pickedId && isLoaded) detailsRef.current?.scrollIntoView({ block: "nearest" });
  }, [pickedId, isLoaded]);

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7">
      <AdvisorTopBar title="Rescue Requests" user={user} search={search} onSearch={setSearch} />

      <div className="mt-6 grid items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <section className={`min-w-0 p-5 xl:min-h-[calc(100svh-8rem)] ${card}`}>
          <h2 className="font-semibold">Requests from customers</h2>
          {groups.length > 0 && <RescuesTable groups={groups} selectedId={selected?.id} />}
          <p
            role="status"
            className={
              matches.length === 0 ? "px-2 py-16 text-center text-sm text-ink-muted" : "sr-only"
            }
          >
            {!isLoaded
              ? "Loading requests"
              : matches.length === 0 &&
                (rescues.length === 0
                  ? "No rescue requests yet. They show here when a customer sends one."
                  : `No requests match “${search.trim()}”`)}
          </p>
        </section>

        {selected && (
          <section
            ref={detailsRef}
            aria-labelledby="rescue-title"
            className={`min-w-0 scroll-my-5 p-5 ${card}`}
          >
            <RescueDetails
              key={selected.id}
              rescue={selected}
              onOpenChat={(event) =>
                chatRef.current.openChat(selected.customer, event.currentTarget)
              }
            />
          </section>
        )}
      </div>

      <p className="mt-4 pr-16 text-sm text-ink-muted">
        Test mode: requests are saved in this browser only.
      </p>

      <AdvisorChat ref={chatRef} />
    </main>
  );
}

function RescuesTable({ groups, selectedId }) {
  const cell = "px-1 py-3 sm:px-2";

  return (
    <div className="relative mt-2">
      <table className="w-full table-fixed text-left text-[13px] sm:text-sm">
        <thead className="text-ink-soft">
          <tr className="border-b border-line">
            <th scope="col" className={`font-semibold ${cell}`}>Customer</th>
            <th scope="col" className={`w-24 font-semibold sm:w-28 ${cell}`}>Problem</th>
            <th scope="col" className={`hidden w-46 font-semibold sm:table-cell ${cell}`}>
              Sent
            </th>
            <th scope="col" className={`w-24 font-semibold sm:w-28 ${cell}`}>Status</th>
          </tr>
        </thead>
        {groups.map(({ label, rescues }) => (
          <tbody key={label}>
            <tr className="border-b border-line">
              <th
                scope="rowgroup"
                colSpan={3}
                className="px-1 pt-4 pb-2 text-[13px] font-medium text-ink-soft sm:px-2"
              >
                {label}
              </th>
              {/* Phones have no Sent column. */}
              <td className="hidden sm:table-cell" />
            </tr>
            {rescues.map(({ id, customer, car, problem, sentAt, status }) => (
              <tr
                key={id}
                className={`relative border-b border-line transition-colors ${
                  id === selectedId ? "bg-brand/15" : "hover:bg-control-hover/50"
                }`}
              >
                <td className={`wrap-break-word ${cell}`}>
                  {/* after:inset-0 makes the whole row clickable. */}
                  <Link
                    href={`/service-advisor/rescue?id=${id}`}
                    scroll={false}
                    aria-current={id === selectedId ? "true" : undefined}
                    className={`rounded-sm font-medium after:absolute after:inset-0 ${focusRing}`}
                  >
                    {customer}
                  </Link>
                  <span className="block text-xs text-ink-muted">{car}</span>
                </td>
                <td className={cell}>{problem}</td>
                <td className={`hidden text-ink-soft sm:table-cell ${cell}`}>
                  {formatDateTime(sentAt)}
                </td>
                <td className={cell}>
                  <Pill status={status} />
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

// What the advisor sees for each saved status.
const pills = {
  Sent: { label: "New", color: "bg-brand text-black" },
  Received: { label: "Accepted", color: "text-accent ring-1 ring-accent ring-inset" },
  "On the way": { label: "On the way", color: "text-accent ring-1 ring-accent ring-inset" },
  Arrived: { label: "Arrived", color: "bg-ready text-ready-ink" },
  Cancelled: { label: "Cancelled", color: "bg-[#5a2633] text-rose-100" },
};

function Pill({ status }) {
  const { label, color } = pills[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs leading-5 whitespace-nowrap ${color}`}
    >
      {label}
    </span>
  );
}

function RescueDetails({ rescue, onOpenChat }) {
  const [message, setMessage] = useState("");
  const titleRef = useRef(null);
  const { status, location } = rescue;

  function update(changes, newMessage) {
    updateRescue(rescue.id, changes);
    setMessage(newMessage);
    // The button that was just used may be gone, so keep the keyboard focus here.
    titleRef.current.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h2
          id="rescue-title"
          ref={titleRef}
          tabIndex={-1}
          className="min-w-0 font-semibold wrap-break-word outline-none"
        >
          {rescue.customer}
        </h2>
        <Pill status={status} />
      </div>

      <dl className="mt-2 text-sm">
        <Detail label="Problem">{rescue.problem}</Detail>
        <Detail label="Car">{rescue.car}</Detail>
        <Detail label="Place">{rescue.place}</Detail>
        <Detail label="Landmarks and notes">{rescue.details}</Detail>
        <Detail label="Phone">
          <a
            href={`tel:+63${rescue.phone}`}
            className={`rounded-sm text-accent underline underline-offset-3 ${focusRing}`}
          >
            +63 {rescue.phone}
          </a>
        </Detail>
        <Detail label="Service">{rescue.service}</Detail>
        <Detail label="Odometer">
          {rescue.odometer && `${Number(rescue.odometer).toLocaleString("en-US")} km`}
        </Detail>
        <Detail label="Sent">{formatDateTime(rescue.sentAt)}</Detail>
        <Detail label="Supervisor">{rescue.supervisor}</Detail>
        <Detail label="Crew arrives in">
          {status === "On the way" &&
            // Requests from before this page existed have no etaAt.
            `About ${rescue.etaMinutes} min${rescue.etaAt ? `, set ${formatDateTime(rescue.etaAt)}` : ""}`}
        </Detail>
        <Detail label="Crew arrived">{rescue.arrivedAt && formatDateTime(rescue.arrivedAt)}</Detail>
      </dl>

      <p role="status" className={message ? "mt-4 text-sm text-ink-soft" : "sr-only"}>
        {/* The customer can cancel right after an update. */}
        {status === "Cancelled" ? "The customer cancelled this request." : message}
      </p>

      {/* The key empties the form when the request moves to its next step. */}
      {isActive(rescue) && <NextStep key={status} rescue={rescue} onUpdate={update} />}

      <button type="button" onClick={onOpenChat} className={`mt-3 w-full ${plainButton}`}>
        Open chat
      </button>

      {location && (
        <>
          <RescueMap
            location={location}
            title="Map of the customer’s location"
            className="mt-5 h-52 rounded-lg"
          />
          <a
            href={`https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=17/${location.lat}/${location.lng}`}
            target="_blank"
            rel="noreferrer"
            className={`mt-2 inline-block rounded-sm py-1 text-sm text-accent underline underline-offset-3 ${focusRing}`}
          >
            Open a bigger map
          </a>
        </>
      )}
    </>
  );
}

// The form that moves a request along: accept it, send the crew, then arrived.
function NextStep({ rescue, onUpdate }) {
  function accept(event) {
    event.preventDefault();
    const supervisor = new FormData(event.currentTarget).get("supervisor").trim();
    onUpdate(
      { status: "Received", supervisor, receivedAt: new Date().toISOString() },
      "Request accepted. The customer can see it.",
    );
  }

  function saveTime(event) {
    event.preventDefault();
    const etaMinutes = Number(new FormData(event.currentTarget).get("minutes"));
    onUpdate(
      { status: "On the way", etaMinutes, etaAt: new Date().toISOString() },
      `The customer now sees “${etaMinutes} minutes away”.`,
    );
  }

  if (rescue.status === "Sent") {
    return (
      <form onSubmit={accept} className="mt-5">
        <label className="block text-xs text-ink-soft">
          Supervisor in charge
          <input
            name="supervisor"
            required
            pattern=".*\S.*"
            title="Enter the supervisor's name"
            maxLength={80}
            autoComplete="off"
            placeholder="Full name"
            className={`mt-1.5 h-11 ${field}`}
          />
        </label>
        <button type="submit" className={`mt-3 w-full ${yellowButton}`}>
          Accept request
        </button>
      </form>
    );
  }

  const isOnTheWay = rescue.status === "On the way";
  return (
    <>
      <form onSubmit={saveTime} className="mt-5 flex items-end gap-2.5">
        <label className="block min-w-0 flex-1 text-xs text-ink-soft">
          Minutes until the crew arrives
          <input
            type="number"
            name="minutes"
            inputMode="numeric"
            required
            min="1"
            max="600"
            defaultValue={rescue.etaMinutes}
            placeholder="e.g. 20"
            className={`mt-1.5 h-11 ${field}`}
          />
        </label>
        <button type="submit" className={`shrink-0 ${isOnTheWay ? plainButton : yellowButton}`}>
          {isOnTheWay ? "Update time" : "Send crew"}
        </button>
      </form>
      {isOnTheWay && (
        <button
          type="button"
          onClick={() =>
            onUpdate(
              { status: "Arrived", arrivedAt: new Date().toISOString() },
              "Marked as arrived.",
            )
          }
          className={`mt-3 w-full ${yellowButton}`}
        >
          Crew arrived
        </button>
      )}
    </>
  );
}

// Shows nothing when there is no value.
function Detail({ label, children }) {
  if (!children) return null;
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3">
      <dt className="shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-right wrap-break-word">{children}</dd>
    </div>
  );
}

// New requests come first, starting with the customer who waited the longest.
function groupByProgress(rescues) {
  return [
    { label: "New", rescues: getNewRescues(rescues) },
    {
      label: "In progress",
      rescues: rescues.filter((rescue) => isActive(rescue) && rescue.status !== "Sent"),
    },
    { label: "Finished", rescues: rescues.filter((rescue) => !isActive(rescue)).reverse() },
  ].filter((group) => group.rescues.length > 0);
}
