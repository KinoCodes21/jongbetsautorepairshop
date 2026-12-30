"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import RescueLayout from "@/components/RescueLayout";
import RescueMap from "@/components/RescueMap";
import { useCustomerBills } from "@/lib/customerBills";
import { getLatestRescue, isActive, updateRescue, useRescues } from "@/lib/rescues";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const card = "rounded-2xl border border-card-line bg-card";
const wideButton = `flex h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-lg font-semibold transition-colors ${focusRing}`;
const yellowButton = `bg-brand text-black hover:bg-yellow-300 active:bg-yellow-500 ${wideButton}`;
const redOutline =
  "border border-red-600 text-red-700 hover:bg-red-600/10 in-data-[theme=dark]:text-red-400";

const stepOrder = ["Sent", "Received", "On the way", "Arrived"];

export default function CustomerRescueTracking({ user, advisor }) {
  const rescues = useRescues();
  const bills = useCustomerBills(user) ?? [];
  const rescue = getLatestRescue(rescues, `${user.firstName} ${user.lastName}`);

  return (
    <RescueLayout user={user} advisor={advisor} bills={bills}>
      {rescue ? (
        <Tracking key={rescue.id} rescue={rescue} />
      ) : (
        rescues && (
          <section className={`mt-5 max-w-xl p-7 ${card}`}>
            <h2 className="font-semibold">You have no rescue request</h2>
            <p className="mt-1 text-sm text-ink-muted">Send one, and you can follow it here.</p>
            <Link href="/customer/rescue" className={`mt-5 ${yellowButton}`}>
              Ask for a rescue
            </Link>
          </section>
        )
      )}
    </RescueLayout>
  );
}

function Tracking({ rescue }) {
  const headlineRef = useRef(null);
  const active = isActive(rescue);
  const { headline, badge } = getSummary(rescue);

  function cancel() {
    updateRescue(rescue.id, { status: "Cancelled" });
    // The cancel buttons are gone, so the keyboard focus moves here.
    headlineRef.current.focus();
  }

  return (
    <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <section className={`flex flex-col gap-6 p-4 sm:p-5 ${card}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-muted px-4 py-3">
          <div role="status" className="min-w-0 flex-1 basis-52">
            <h2 ref={headlineRef} tabIndex={-1} className="font-semibold outline-none">
              {headline}
            </h2>
            <p className="text-sm wrap-break-word text-ink-muted">
              {active && "Stay near your car. "}
              {rescue.place}
            </p>
          </div>
          <p
            className={`rounded-md border px-4 py-2 text-xs font-semibold ${
              rescue.status === "Cancelled"
                ? "border-ink-muted text-ink-soft"
                : "border-plate-ready text-plate-ready"
            }`}
          >
            {badge}
          </p>
        </div>

        <div className="sm:px-3">
          <RescueMap location={rescue.location} className="h-64 rounded-lg sm:h-80" />
          {/* TODO: show the crew's real position and route here. */}
          {active && (
            <p className="mt-2 text-xs text-ink-muted">
              {rescue.location ? "The pin is the location you shared. " : ""}
              The crew’s live position will show here once tracking is connected.
            </p>
          )}
        </div>

        <div className="sm:px-3">
          <h3 className="sr-only">Your request</h3>
          <p className="w-fit rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-black">
            {rescue.problem}
          </p>
          <dl className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Detail label="Car">{rescue.car}</Detail>
            <Detail label="Service">{rescue.service || "Not given"}</Detail>
            <Detail label="Where are you?">{rescue.place}</Detail>
            <Detail label="Phone number">+63 {rescue.phone}</Detail>
          </dl>
        </div>
      </section>

      <div className="space-y-4">
        <Steps rescue={rescue} />
        {active && <CancelButton onCancel={cancel} />}
        <Link href="/customer/rescue" className={yellowButton}>
          {active ? "Back" : "New rescue request"}
        </Link>
      </div>
    </div>
  );
}

function Steps({ rescue }) {
  const { status, sentAt, supervisor, receivedAt, etaMinutes, arrivedAt } = rescue;
  const reached = stepOrder.indexOf(status);
  const steps = [
    { title: "Request sent", note: formatTime(sentAt) },
    {
      title: "Supervisor got it",
      note: receivedAt && [supervisor, formatTime(receivedAt)].filter(Boolean).join(" · "),
    },
    {
      title: "Crew on the way",
      note: status === "On the way" && etaMinutes ? `About ${etaMinutes} min` : "",
    },
    { title: "Crew arrives", note: arrivedAt && formatTime(arrivedAt) },
  ];

  return (
    <section className="rounded-xl border border-ink-muted p-6">
      <h2 className="text-lg font-semibold">Rescue status</h2>
      {status === "Cancelled" ? (
        <p className="mt-3 text-sm text-ink-muted">
          Sent at {formatTime(sentAt)}, then cancelled.
        </p>
      ) : (
        <ol className="mt-5">
          {steps.map(({ title, note }, index) => {
            const isCurrent = index === reached && status !== "Arrived";
            const isDone = index <= reached && !isCurrent;
            return (
              <li
                key={title}
                aria-current={isCurrent ? "step" : undefined}
                className="group relative flex gap-4 pb-8 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-6 bottom-0 left-[11px] w-0.5 bg-brand group-last:hidden in-data-[theme=light]:bg-accent"
                />
                <StepDot isDone={isDone} isCurrent={isCurrent} />
                <div className={index > reached ? "text-ink-muted" : ""}>
                  <p className="font-semibold">
                    {title}
                    {isDone && <span className="sr-only">, done</span>}
                  </p>
                  {note && <p className="text-sm text-ink-muted">{note}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function StepDot({ isDone, isCurrent }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-brand in-data-[theme=light]:border-accent ${
        isDone ? "bg-brand text-black" : ""
      }`}
    >
      {isDone && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" className="size-3.5">
          <path d="m5 12 5 5 9-10" />
        </svg>
      )}
      {isCurrent && (
        <span className="size-2.5 rounded-full bg-brand in-data-[theme=light]:bg-accent" />
      )}
    </span>
  );
}

function CancelButton({ onCancel }) {
  // null until it is first pressed, so only "Keep it" moves the focus back.
  const [isAsking, setIsAsking] = useState(null);

  if (!isAsking) {
    return (
      <button
        type="button"
        autoFocus={isAsking === false}
        onClick={() => setIsAsking(true)}
        className={`${wideButton} ${redOutline}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
          className="size-5"
        >
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9 9l6 6M15 9l-6 6" />
        </svg>
        Cancel rescue request
      </button>
    );
  }
  return (
    <div className="rounded-lg border border-red-600 p-4">
      <p className="text-center font-medium">Cancel this rescue?</p>
      <div className="mt-3 flex gap-3 text-sm font-semibold">
        <button
          type="button"
          autoFocus
          onClick={() => setIsAsking(false)}
          className={`h-11 flex-1 cursor-pointer rounded-lg border border-ink-muted hover:bg-control-hover ${focusRing}`}
        >
          Keep it
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={`h-11 flex-1 cursor-pointer rounded-lg bg-red-700 text-white hover:bg-red-800 ${focusRing}`}
        >
          Yes, cancel
        </button>
      </div>
    </div>
  );
}

function Detail({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="mt-2 min-h-11 rounded-lg border border-card-line bg-control px-3 py-2.5 text-sm wrap-break-word">
        {children}
      </dd>
    </div>
  );
}

function getSummary({ status, etaMinutes }) {
  switch (status) {
    case "Received":
      return { headline: "The shop got your request", badge: "Preparing a crew" };
    case "On the way":
      return {
        headline: etaMinutes
          ? `Your rescue crew is ${etaMinutes} minutes away`
          : "Your rescue crew is on the way",
        badge: "Team dispatched",
      };
    case "Arrived":
      return { headline: "Your rescue crew is here", badge: "Team arrived" };
    case "Cancelled":
      return { headline: "Your rescue request was cancelled", badge: "Cancelled" };
    default:
      return { headline: "Waiting for the shop to answer", badge: "Request sent" };
  }
}

// "10:24 AM", in Philippine time.
function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
  });
}
