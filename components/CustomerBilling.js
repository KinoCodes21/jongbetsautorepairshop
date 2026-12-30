"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import CustomerCarPanel from "@/components/CustomerCarPanel";
import CustomerChat from "@/components/CustomerChat";
import CustomerJobCard from "@/components/CustomerJobCard";
import CustomerTopBar from "@/components/CustomerTopBar";
import { formatDateTime, recordApproval, recordPayment } from "@/lib/billing";
import {
  formatPesos,
  getNotifications,
  onlinePaymentMethods,
  useCustomerBills,
} from "@/lib/customerBills";
import { getRepairs, isFinished } from "@/lib/customerHome";
import { formatJobNumber, getSubtotal } from "@/lib/jobCards";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
// This font has no peso sign, so that one comes from Inter.
const narrow = "font-[family-name:var(--font-barlow),var(--font-inter)] font-semibold";
const yellowButton = `cursor-pointer rounded-lg bg-brand text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`;
const box = "rounded-xl border border-card-line bg-card";

export default function CustomerBilling({ user, advisor }) {
  // The home page opens this one as /customer/billing?job=1001.
  const jobInLink = Number(useSearchParams().get("job"));
  const [selectedId, setSelectedId] = useState(jobInLink);
  const chatRef = useRef(null);
  const savedBills = useCustomerBills(user);

  const bills = savedBills ?? [];
  // The newest unpaid car, unless another one was picked.
  const bill =
    bills.find(({ job }) => job.id === selectedId) ??
    bills.find((item) => !isFinished(item)) ??
    bills[0];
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

      {/* The space at the bottom keeps the chat button off the Pay button. */}
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-28 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Billing</h1>
            <p className="mt-1 text-ink-muted">See the work on your car and pay your bill.</p>
          </div>
          {bills.length > 1 && (
            <CarSelect bills={bills} selectedId={bill.job.id} onSelect={setSelectedId} />
          )}
        </div>
        {/* TODO: remove this note once a payment service is connected. */}
        <p className="mt-3 text-sm font-medium text-accent">
          Test mode: Pay does not take real money yet. Please pay at the shop.
        </p>

        <div className="mt-5 grid items-start gap-x-7 gap-y-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="grid min-w-0 gap-5">
            <CustomerCarPanel repairs={repairs} bodyType={bill?.job.bodyType} />
            {bill && hasPrice(bill) && <PartsAndWork bill={bill} customer={getName(user)} />}
          </div>
          <div className="grid min-w-0 gap-5">
            <CustomerJobCard bill={bill} repairs={repairs} />
            {savedBills && (
              <TotalBill
                key={bill?.job.id}
                bill={bill}
                // Keeps this bill open once it is paid.
                onPaid={() => setSelectedId(bill.job.id)}
              />
            )}
          </div>
        </div>
      </main>

      <CustomerChat ref={chatRef} user={user} advisor={advisor} bills={bills} />
    </div>
  );
}

function CarSelect({ bills, selectedId, onSelect }) {
  return (
    <label className="w-full text-xs text-ink-muted sm:w-auto">
      Show the bill for
      <select
        value={selectedId}
        onChange={(event) => onSelect(Number(event.target.value))}
        className={`mt-1.5 block h-11 w-full rounded-lg border border-card-line bg-control px-3 text-base text-ink sm:text-sm ${focusRing}`}
      >
        {bills.map(({ job }) => (
          <option key={job.id} value={job.id} className="bg-page-from">
            {formatJobNumber(job.id)} · {job.vehicleMake} {job.vehicleModel} · {job.plate}
          </option>
        ))}
      </select>
    </label>
  );
}

// The left side: what the customer approved, and every line that adds up to it.
function PartsAndWork({ bill, customer }) {
  const { job, approvalStatus, approval, total } = bill;
  const totalRef = useRef(null);
  const lines = getLines(job);

  function approve() {
    recordApproval(bill, customer);
    // The button is gone, so keep the keyboard focus here.
    totalRef.current.focus({ preventScroll: true });
  }

  return (
    <div className="grid min-w-0 gap-2">
      <section className="rounded-xl bg-brand px-5 py-3 text-black">
        <h2
          ref={totalRef}
          tabIndex={-1}
          className={`flex flex-wrap items-baseline justify-between gap-x-4 text-3xl outline-none ${narrow}`}
        >
          {approval ? "Approved total" : "Estimate total"}{" "}
          <span>{formatPesos(approval?.amount ?? total)}</span>
        </h2>
        {approvalStatus === "Waiting" && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-black/20 pt-3 pb-1 text-sm">
            <p>Approve this so we can continue the repair.</p>
            <button
              type="button"
              onClick={approve}
              className="h-11 cursor-pointer rounded-lg bg-black px-5 font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Approve estimate
            </button>
          </div>
        )}
        {approvalStatus === "Declined" && (
          <p className="mt-1 text-sm">You declined this estimate. Chat with us to change it.</p>
        )}
      </section>

      <section className={`p-4 sm:p-5 ${box}`}>
        <h2 id="lines-title" className="text-lg font-medium">
          Parts and work
        </h2>
        <table
          aria-labelledby="lines-title"
          className="mt-3 w-full table-fixed border-separate border-spacing-x-2 text-left text-sm sm:border-spacing-x-4"
        >
          <thead className="text-ink-muted">
            <tr>
              <th scope="col" className="py-2 font-semibold">Work on your car</th>
              <th scope="col" className="py-2 font-semibold">Part bought</th>
              <th scope="col" className="w-[26%] py-2 font-semibold">Price</th>
            </tr>
          </thead>
          <tbody className="align-baseline">
            {lines.map(({ id, work, part, price }) => (
              <tr key={id}>
                <td className="border-b border-line py-2.5 font-semibold wrap-break-word">
                  {work ?? <Nothing />}
                </td>
                <td className="border-b border-line py-2.5 wrap-break-word">
                  {part ?? <Nothing />}
                </td>
                <td className={`border-b border-line py-2.5 text-xl ${narrow}`}>
                  {formatPesos(price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Nothing() {
  return (
    <span className="font-normal text-ink-muted">
      <span aria-hidden="true">–</span>
      <span className="sr-only">None</span>
    </span>
  );
}

// The right side: the total, how it is made up, and paying it.
function TotalBill({ bill, onPaid }) {
  const [method, setMethod] = useState(onlinePaymentMethods[0]);
  const dialogRef = useRef(null);
  const statusRef = useRef(null);

  if (!bill || !hasPrice(bill)) {
    return (
      <section className={`p-5 ${box}`}>
        <h2 className={`text-3xl text-accent ${narrow}`}>Total bill</h2>
        <p className="mt-2 text-sm text-ink-muted">
          {bill?.isOutdated
            ? "The price is being updated. We’ll send you the new estimate."
            : "No bill yet. It will show here once we send you the price."}
        </p>
        {bill?.paid > 0 && (
          <>
            <h3 className="mt-4 text-sm font-semibold">Payments so far</h3>
            <Payments payments={bill.payments} />
          </>
        )}
      </section>
    );
  }

  const { job, total, parts, additional, paid, balance, approvalStatus } = bill;
  const isPaid = balance === 0;

  function pay() {
    // TEMPORARY: nothing is charged. Once a payment service like PayMongo is
    // connected, open its checkout here and record the payment when it confirms.
    recordPayment(bill, { amount: balance, method: `${method} (test)` });
    onPaid();
    dialogRef.current.close();
    // The Pay button is gone, so move the keyboard focus to the result.
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid gap-2">
        <h2
          className={`flex flex-wrap items-baseline justify-between gap-x-4 rounded-xl border border-accent px-5 py-3 text-3xl text-accent ${narrow}`}
        >
          Total bill <span>{formatPesos(total)}</span>
        </h2>
        <dl className={`px-4 py-3 text-sm sm:px-5 ${box}`}>
          <Row label="Part price">{parts}</Row>
          <Row label="Labor">{total - parts - additional}</Row>
          {additional > 0 && <Row label="Additional charges">{additional}</Row>}
          {paid > 0 && <Row label="Paid">{-paid}</Row>}
          {paid > 0 && <Row label="Left to pay">{balance}</Row>}
        </dl>
      </div>

      {paid > 0 && (
        <section className={`px-4 py-4 sm:px-5 ${box}`}>
          <h3 ref={statusRef} tabIndex={-1} className="font-semibold outline-none">
            {isPaid ? "Your bill is paid" : "Payments so far"}
          </h3>
          <Payments payments={bill.payments} />
        </section>
      )}

      {!isPaid && (
        <div>
          <fieldset>
            <legend className="text-sm text-ink-muted">Payment method</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {onlinePaymentMethods.map((name) => (
                <label
                  key={name}
                  className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-card-line bg-card px-1 text-center text-sm transition-colors hover:bg-control-hover has-checked:border-brand has-checked:bg-brand has-checked:font-semibold has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={name}
                    checked={method === name}
                    onChange={() => setMethod(name)}
                    className="sr-only"
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            disabled={approvalStatus !== "Approved"}
            onClick={() => dialogRef.current.showModal()}
            className={`mt-3 h-14 w-full text-3xl disabled:pointer-events-none disabled:opacity-50 ${yellowButton} ${narrow}`}
          >
            Pay
          </button>
          {approvalStatus !== "Approved" && (
            <p className="mt-2 text-sm text-ink-muted">
              You can pay once the estimate is approved.
            </p>
          )}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="pay-title"
        onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-card-line bg-page-from text-ink backdrop:bg-black/80"
      >
        <div className="p-5">
          <h2 id="pay-title" className="text-xl font-bold">
            Pay {formatPesos(balance)} with {method}?
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {formatJobNumber(job.id)} · {job.vehicleMake} {job.vehicleModel} · {job.plate}
          </p>
          <p className="mt-4 rounded-lg border border-accent px-3 py-2.5 text-sm">
            This is a test. No money will be taken, and the bill is only marked as paid in this
            browser.
          </p>
          <button
            type="button"
            onClick={pay}
            className={`mt-5 h-12 w-full font-semibold ${yellowButton}`}
          >
            Make a test payment
          </button>
          <button
            type="button"
            onClick={() => dialogRef.current.close()}
            className={`mt-3 h-12 w-full cursor-pointer rounded-lg border border-ink-muted font-semibold transition-colors hover:bg-control-hover ${focusRing}`}
          >
            Cancel
          </button>
        </div>
      </dialog>
    </div>
  );
}

function Row({ label, children: amount }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
      <dt className="font-semibold">{label}</dt>
      <dd className={`text-xl ${narrow}`}>{formatPesos(amount)}</dd>
    </div>
  );
}

function Payments({ payments }) {
  return (
    <ul className="mt-2 space-y-2 text-sm">
      {payments.map(({ id, paidAt, amount, method }) => (
        <li key={id} className="flex justify-between gap-4">
          <span>
            {method}
            <span className="block text-xs text-ink-muted">{formatDateTime(paidAt)}</span>
          </span>
          <span className={`text-xl ${narrow}`}>{formatPesos(amount)}</span>
        </li>
      ))}
    </ul>
  );
}

// Prices stay hidden until the shop sends them, and while they are changing.
function hasPrice({ approvalStatus }) {
  return approvalStatus !== "Not sent";
}

// One line for the labor of each task and one for each part. The job card
// doesn't say which part belongs to which task, so they can't share a line.
function getLines({ tasks, parts, additionalCharges }) {
  const lines = [
    ...tasks.map(({ id, name, laborCost }) => ({
      id: `task-${id}`,
      work: name,
      price: Number(laborCost),
    })),
    ...parts.map((part) => ({
      id: `part-${part.id}`,
      part: Number(part.quantity) > 1 ? `${part.name} ×\u00a0${part.quantity}` : part.name,
      price: getSubtotal(part),
    })),
  ];
  if (Number(additionalCharges) > 0) {
    lines.push({ id: "additional", work: "Additional charges", price: Number(additionalCharges) });
  }
  return lines;
}

function getName({ firstName, lastName }) {
  return `${firstName} ${lastName}`;
}
