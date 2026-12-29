"use client";

import { useRef, useState } from "react";
import CustomerCar from "@/components/CustomerCar";
import CustomerChat from "@/components/CustomerChat";
import CustomerTopBar from "@/components/CustomerTopBar";
import { getBill, useBillingRecords } from "@/lib/billing";
import {
  formatDay,
  getAmountDue,
  getHeadline,
  getRepairLength,
  getRepairs,
  isFinished,
  isSameName,
  nextVisit,
  shop,
} from "@/lib/customerHome";
import { formatJobNumber, useJobCards } from "@/lib/jobCards";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const card = "rounded-2xl border bg-card";

const progressColors = {
  done: { line: "border-brand", text: "text-brand" },
  fixing: { line: "border-[#ff6b6b]", text: "text-[#ff6b6b]" },
  waiting: { line: "border-white", text: "text-zinc-200" },
};

export default function CustomerHome({ user, advisor }) {
  const [selectedId, setSelectedId] = useState(null);
  const chatRef = useRef(null);
  const jobCards = useJobCards();
  const records = useBillingRecords();

  const isLoading = jobCards === null;
  const fullName = `${user.firstName} ${user.lastName}`;
  const bills = (jobCards ?? [])
    .filter((job) => job.status !== "Cancelled" && isSameName(job.customerName, fullName))
    .map((job) => getBill(job, records[job.id]));
  // The newest car still in the shop, unless another one was picked in the search.
  const bill =
    bills.find(({ job }) => job.id === selectedId) ?? bills.find((item) => !isFinished(item));
  const repairs = bill ? getRepairs(bill) : [];

  const notifications = bills
    .filter(({ approvalStatus }) => approvalStatus === "Waiting")
    .map(({ job }) => ({
      id: job.id,
      text: `The estimate for ${job.plate} needs your approval`,
      onOpen: (button) => chatRef.current.openChat(button),
    }));

  return (
    <div className="min-w-0 text-ink">
      <CustomerTopBar
        user={user}
        jobs={bills.map(({ job }) => job)}
        onSelectJob={setSelectedId}
        notifications={notifications}
      />

      <main className="mx-auto w-full max-w-[1600px] px-4 pt-8 pb-28 sm:px-7 lg:pt-[clamp(1.5rem,5svh,3.5rem)]">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Hi {user.firstName}
          {!isLoading && `, ${getHeadline(bill)}`}
        </h1>
        <p className="mt-1.5 min-h-6 text-ink-muted">
          {bill ? (
            <PickupDate job={bill.job} />
          ) : (
            !isLoading && "Your car’s repair will show here once we check it in."
          )}
        </p>

        <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,2.2fr)_minmax(18rem,1fr)]">
          <CarPanel repairs={repairs} />
          <div className="grid items-start gap-5 md:grid-cols-2 xl:row-span-2 xl:grid-cols-1">
            <JobCard bill={bill} repairs={repairs} />
            <BillCard bill={bill} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <ShopCard />
            <NextVisitCard />
          </div>
        </div>
      </main>

      <CustomerChat ref={chatRef} user={user} advisor={advisor} bills={bills} />
    </div>
  );
}

function PickupDate({ job }) {
  const isReady = job.status === "Completed";
  return (
    <>
      {isReady ? "Repair finished: " : "Estimated pickup: "}
      <span className="font-semibold text-accent">
        {job.completionDate ? formatDay(job.completionDate) : "Not set yet"}
      </span>
    </>
  );
}

// Dark in light mode too, so the lines of the car stay easy to see.
function CarPanel({ repairs }) {
  const onCar = repairs.filter(({ part }) => part);
  const parts = Object.fromEntries(onCar.map(({ part, progress }) => [part.id, progress]));

  return (
    <section
      aria-label="Your car’s repairs"
      className="@container rounded-2xl border border-brand/70 bg-linear-to-br from-[#0b0b0c] to-[#1f1f20] text-white"
    >
      <div className="relative">
        <CustomerCar parts={parts} className="w-full" />
        {/* The labels need room, so small screens show them as a list below. */}
        {onCar.map((repair) => (
          <RepairLabel
            key={repair.id}
            repair={repair}
            className="absolute hidden max-w-42 @2xl:block"
            style={getPosition(repair.part)}
          />
        ))}
      </div>
      {repairs.length > 0 && (
        <ul
          className={`flex flex-wrap gap-2.5 px-4 pb-4 ${
            onCar.length === repairs.length ? "@2xl:hidden" : ""
          }`}
        >
          {repairs.map((repair) => (
            <li key={repair.id} className={repair.part ? "@2xl:hidden" : ""}>
              <RepairLabel repair={repair} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RepairLabel({ repair, className = "", style }) {
  const { line, text } = progressColors[repair.progress];
  return (
    <div
      style={style}
      className={`border-l-3 bg-[#1c1c1f] py-1.5 pr-3 pl-3 text-xs leading-snug ${line} ${className}`}
    >
      <p className="line-clamp-2 font-semibold wrap-break-word">{repair.name}</p>
      <p className={text}>{repair.label}</p>
    </div>
  );
}

function JobCard({ bill, repairs }) {
  if (!bill) {
    return (
      <section className={`border-ink-muted p-5 ${card}`}>
        <h2 className="rounded-md bg-brand px-3 py-1.5 font-bold text-black">Job card</h2>
        <p className="py-10 text-center text-sm text-ink-muted">No job card yet</p>
      </section>
    );
  }

  const { job } = bill;
  const unfinished = repairs.filter(({ progress }) => progress !== "done");
  const technicians = [...new Set(job.tasks.map(({ technician }) => technician).filter(Boolean))];
  const length = getRepairLength(job);

  return (
    <section className={`border-ink-muted p-5 ${card}`}>
      <div className="flex items-center justify-between gap-3 rounded-md bg-brand px-3 py-1.5 text-black">
        <h2 className="font-bold">Job card</h2>
        <p className="text-sm font-semibold">{formatJobNumber(job.id)}</p>
      </div>

      <dl className="text-sm">
        <dt className="mt-3 text-ink-muted">Car name/model</dt>
        <dd className="text-2xl font-bold wrap-break-word">
          {job.vehicleMake} {job.vehicleModel}
        </dd>
        <dt className="mt-2 text-ink-muted">Plate no.</dt>
        <dd className="mt-1 w-fit rounded-md bg-white px-3 py-0.5 font-bold text-black ring-1 ring-black/10">
          {job.plate}
        </dd>

        <div className="mt-3 flex justify-between gap-4 border-y border-line py-3">
          <dt className="text-ink-muted">Client name</dt>
          <dd className="text-right font-semibold">{job.customerName}</dd>
        </div>

        <dt className="mt-3 text-ink-muted">Damage</dt>
        <dd className="mt-1.5 font-medium">
          {repairs.length === 0 ? (
            <p className="wrap-break-word">{job.problem || "Being checked"}</p>
          ) : unfinished.length === 0 ? (
            <p>All repairs are done</p>
          ) : (
            <ul className="space-y-1.5">
              {unfinished.map(({ id, name }) => (
                <li key={id} className="wrap-break-word">
                  {name}
                </li>
              ))}
            </ul>
          )}
        </dd>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <Icon path="M14 6a4.5 4.5 0 0 1 6-3l-3 3 1 2 2 1 2-3a4.5 4.5 0 0 1-7 5L7 20a2.5 2.5 0 0 1-3.5-3.5L13 8z" />
            <dt className="mt-2 text-xs text-ink-muted">Technician</dt>
            <dd className="mt-1 space-y-1 font-semibold">
              {technicians.length > 0
                ? technicians.map((name) => <p key={name}>{name}</p>)
                : "Not assigned yet"}
            </dd>
          </div>
          <div>
            <Icon path="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2" />
            <dt className="mt-2 text-xs text-ink-muted">Length of repair</dt>
            <dd className="mt-1 font-semibold">
              {length?.days ?? "Not set yet"}
              {length && (
                <p className="mt-1 text-xs font-normal text-ink-muted">{length.dates}</p>
              )}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}

function BillCard({ bill }) {
  const amount = bill ? getAmountDue(bill) : null;

  return (
    <section className={`border-accent/80 p-5 ${card}`}>
      <h2 className="text-lg font-semibold">Current bill</h2>
      <p className="text-sm text-ink-muted">Pay on release</p>
      <div className="mt-4 rounded-xl bg-control px-5 py-7">
        {amount === null ? (
          <p className="text-sm text-ink-muted">No bill yet</p>
        ) : (
          <p className="text-3xl font-bold text-accent">
            {amount === 0 ? "Paid" : formatPesos(amount)}
          </p>
        )}
      </div>
    </section>
  );
}

function ShopCard() {
  const mapLink =
    shop.address &&
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;

  return (
    <section className={`border-card-line/60 p-5 ${card}`}>
      <CardHeader title="Jongbet’s shop" linkLabel="Open in Google Maps" href={mapLink}>
        {shop.address || "Address coming soon"}
        {shop.openingHours && <span className="block">{shop.openingHours}</span>}
      </CardHeader>
      {/* A drawing, not a real map. */}
      <svg
        viewBox="0 0 178 54"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="mt-4 h-28 w-full rounded-lg bg-[#ecedef]"
      >
        <g fill="none" stroke="#fff" strokeWidth="6">
          <path d="M-4 38 90 20 182 2M62 56 104 22 122-4M100 21 182 48" />
        </g>
        <path
          d="M-2 13C25 4 45 20 66 25S100 27 125 31 160 30 180 24"
          fill="none"
          stroke="#8a8d96"
          strokeWidth="1.5"
        />
        <circle cx="89" cy="27" r="8.5" fill="#ffc400" />
        <circle cx="89" cy="27" r="3.25" fill="none" stroke="#18181b" strokeWidth="1.5" />
      </svg>
    </section>
  );
}

function NextVisitCard() {
  const [month, day] = nextVisit ? formatDay(nextVisit.date).split(" ") : [];

  return (
    <section className={`flex flex-col border-card-line/60 p-5 ${card}`}>
      {/* TODO: link to the bookings page once it exists. */}
      <CardHeader title="Next visit" linkLabel="Open bookings">
        Suggested by your advisor
      </CardHeader>
      <div className="mt-4 flex min-h-28 flex-1 items-center gap-4 rounded-lg bg-control px-4">
        {nextVisit ? (
          <>
            <p className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand text-sm leading-tight font-semibold text-black">
              {month} <span className="text-xl font-bold">{day}</span>
            </p>
            <div className="min-w-0">
              <p className="font-semibold">{nextVisit.service}</p>
              <p className="text-sm text-ink-muted">{nextVisit.note}</p>
            </div>
          </>
        ) : (
          <p className="text-sm text-ink-muted">No visit planned yet</p>
        )}
      </div>
    </section>
  );
}

// Without an href, the arrow shows but doesn't open anything yet.
function CardHeader({ title, linkLabel, href, children }) {
  const className = "flex size-11 shrink-0 items-center justify-center rounded-lg bg-control";
  const arrow = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M6 18 18 6M8 6h10v10" />
    </svg>
  );

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-ink-muted">{children}</p>
      </div>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={linkLabel}
          className={`transition-colors hover:bg-control-hover ${className} ${focusRing}`}
        >
          {arrow}
        </a>
      ) : (
        <span aria-disabled="true" title="Coming soon" className={className}>
          {arrow}
        </span>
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
      className="size-5 text-accent"
    >
      <path d={path} />
    </svg>
  );
}

function getPosition({ left, top, bottom, width }) {
  return {
    maxWidth: width && `${width}%`,
    left: `${left}%`,
    ...(top === undefined ? { bottom: `${bottom}%` } : { top: `${top}%` }),
  };
}

function formatPesos(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
}
