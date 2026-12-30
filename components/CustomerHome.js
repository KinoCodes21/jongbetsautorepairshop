"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import CustomerCarPanel from "@/components/CustomerCarPanel";
import CustomerChat from "@/components/CustomerChat";
import CustomerJobCard from "@/components/CustomerJobCard";
import CustomerShopCard, { CardHeader } from "@/components/CustomerShopCard";
import CustomerTopBar from "@/components/CustomerTopBar";
import { formatPesos, getNotifications, useCustomerBills } from "@/lib/customerBills";
import {
  formatDay,
  getAmountDue,
  getHeadline,
  getRepairs,
  isFinished,
  nextVisit,
} from "@/lib/customerHome";

const card = "rounded-2xl border bg-card";

export default function CustomerHome({ user, advisor }) {
  // Searching on another customer page opens this one as /customer?job=1001.
  const jobInLink = Number(useSearchParams().get("job"));
  const [selectedId, setSelectedId] = useState(jobInLink);
  const chatRef = useRef(null);
  const savedBills = useCustomerBills(user);

  const isLoading = savedBills === null;
  const bills = savedBills ?? [];
  // The newest car still in the shop, unless another one was picked in the search.
  const bill =
    bills.find(({ job }) => job.id === selectedId) ?? bills.find((item) => !isFinished(item));
  const repairs = bill ? getRepairs(bill) : [];

  const notifications = getNotifications(bills).map((notification) => ({
    ...notification,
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
          <CustomerCarPanel repairs={repairs} bodyType={bill?.job.bodyType} />
          <div className="grid items-start gap-5 md:grid-cols-2 xl:row-span-2 xl:grid-cols-1">
            <CustomerJobCard bill={bill} repairs={repairs} />
            <BillCard bill={bill} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <CustomerShopCard />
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

function BillCard({ bill }) {
  const amount = bill ? getAmountDue(bill) : null;

  return (
    <section className={`border-accent/80 p-5 ${card}`}>
      <CardHeader
        title="Current bill"
        linkLabel="Open billing"
        href={bill ? `/customer/billing?job=${bill.job.id}` : "/customer/billing"}
      >
        Pay on release
      </CardHeader>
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

function NextVisitCard() {
  const [month, day] = nextVisit ? formatDay(nextVisit.date).split(" ") : [];

  return (
    <section className={`flex flex-col border-card-line/60 p-5 ${card}`}>
      <CardHeader title="Next visit" linkLabel="Open bookings" href="/customer/bookings">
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
