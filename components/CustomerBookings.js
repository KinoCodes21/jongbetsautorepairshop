"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import CustomerCalendar from "@/components/CustomerCalendar";
import CustomerChat from "@/components/CustomerChat";
import CustomerShopCard from "@/components/CustomerShopCard";
import CustomerTopBar from "@/components/CustomerTopBar";
import {
  createBooking,
  removeDraft,
  saveDraft,
  updateBooking,
  useBookings,
} from "@/lib/bookings";
import { getNotifications, useCustomerBills } from "@/lib/customerBills";
import { formatDay } from "@/lib/customerHome";
import { formatDate } from "@/lib/jobCards";
import { formatVehicle, useVehicles } from "@/lib/vehicles";
import { serviceTypes, timeSlots } from "@/lib/walkIn";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton =
  "cursor-pointer bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500";
const outlineButton =
  "cursor-pointer border border-ink-muted transition-colors hover:bg-control-hover";
const card = "rounded-2xl border border-card-line bg-card";
const field = `w-full rounded-lg border border-card-line bg-control px-3 text-base text-ink placeholder:text-ink-muted sm:text-sm ${focusRing}`;
const fieldLabel = "text-sm text-ink-soft";

// The statuses a booking can still be rescheduled or cancelled in.
const openStatuses = ["Pending", "Confirmed"];

export default function CustomerBookings({ user, advisor, shopSlots, now }) {
  const router = useRouter();
  const [edits, setEdits] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [pickedMonth, setPickedMonth] = useState(null);
  const [message, setMessage] = useState("");
  const formRef = useRef(null);
  const messageRef = useRef(null);
  const chatRef = useRef(null);
  const saved = useBookings();
  const savedBills = useCustomerBills(user);
  const bills = savedBills ?? [];

  const customer = `${user.firstName} ${user.lastName}`;
  // The primary vehicle comes first.
  const cars = (useVehicles(customer, savedBills) ?? []).map(formatVehicle);
  const bookings = (saved?.bookings ?? []).filter((booking) => booking.customer === customer);
  const upcoming = bookings
    .filter(({ date, status }) => date >= now.date && status !== "Cancelled")
    .toSorted((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const editing = upcoming.find(({ id }) => id === editingId);

  // What was typed wins over the booking being changed or the saved draft.
  const form = {
    car: cars[0] ?? "",
    service: "",
    date: "",
    odometer: "",
    time: "",
    serviceType: "",
    concern: "",
    ...(editing ?? saved?.drafts[customer]),
    ...edits,
  };
  // An old draft can hold a day that has passed, or a time that is now taken.
  // An empty date is kept only while the customer is typing one.
  const date = form.date >= now.date || edits.date === "" ? form.date : getFirstDate(now);
  const otherBookings = bookings.filter(({ id }) => id !== editing?.id);
  const closedTimes = getClosedTimes([...shopSlots, ...otherBookings], date, now);
  const time = closedTimes.includes(form.time) ? "" : form.time;
  const month = pickedMonth ?? (date || now.date).slice(0, 7);

  function change(changes) {
    setEdits({ ...edits, ...changes });
    setMessage("");
  }

  function changeDate(newDate) {
    change({ date: newDate });
    setPickedMonth(null);
  }

  // Empties the form, or fills it with the booking to change.
  function resetForm(bookingId = null) {
    setEdits({});
    setEditingId(bookingId);
    setPickedMonth(null);
    setMessage("");
  }

  function getDetails() {
    const { car, service, odometer, serviceType, concern } = form;
    return {
      car: car.trim(),
      service: service.trim(),
      date,
      odometer,
      time,
      serviceType,
      concern: concern.trim(),
    };
  }

  function book(event) {
    event.preventDefault();
    // The shop confirms again when a booking changes.
    if (editing) updateBooking(editing.id, { ...getDetails(), status: "Pending" });
    else createBooking(customer, getDetails());
    resetForm();
    setMessage(
      `${editing ? "Booking changed to" : "Booked for"} ${formatDate(date)} at ${formatTime(time)}.`,
    );
  }

  function keepDraft() {
    saveDraft(customer, getDetails());
    setMessage("Draft saved. It will be here when you come back.");
  }

  function cancelForm() {
    if (!editing) removeDraft(customer);
    resetForm();
    setMessage(editing ? "Your booking was not changed." : "The form was cleared.");
  }

  function reschedule(id) {
    resetForm(id);
    formRef.current.scrollIntoView();
    formRef.current.elements.date.focus({ preventScroll: true });
  }

  function cancelBooking({ id, date: day, time: slot }) {
    updateBooking(id, { status: "Cancelled" });
    if (id === editingId) resetForm();
    setMessage(`Your booking on ${formatDate(day)} at ${formatTime(slot)} was cancelled.`);
    // The booking's own buttons are gone, so the keyboard focus moves here.
    messageRef.current.focus();
  }

  return (
    <div className="min-w-0 text-ink">
      <CustomerTopBar
        user={user}
        jobs={bills.map(({ job }) => job)}
        onSelectJob={(id) => router.push(`/customer?job=${id}`)}
        notifications={getNotifications(bills).map((notification) => ({
          ...notification,
          onOpen: (button) => chatRef.current.openChat(button),
        }))}
      />

      <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-28 sm:px-7">
        <h1 className="text-2xl font-bold sm:text-3xl">My bookings</h1>
        <p className="mt-1 text-ink-muted">Track, reschedule, or cancel a service appointment.</p>

        <form
          ref={formRef}
          onSubmit={book}
          className="mt-5 grid scroll-mt-5 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_21rem] xl:grid-rows-[auto_auto_1fr]"
        >
          <section className={`flex flex-col gap-7 p-5 sm:p-7 md:col-span-2 xl:col-span-1 xl:row-span-3 ${card}`}>
            <h2 className="font-semibold">
              {editing ? "Change your booking" : "Tell us what the car needs"}
            </h2>

            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <Field label="Car">
                <input
                  name="car"
                  required
                  list="customer-cars"
                  autoComplete="off"
                  value={form.car}
                  onChange={(event) => change({ car: event.target.value })}
                  placeholder="Make, model and plate number"
                  className={`h-11 ${field}`}
                />
                {/* Suggests the customer's vehicles. */}
                <datalist id="customer-cars">
                  {cars.map((car) => (
                    <option key={car} value={car} />
                  ))}
                </datalist>
              </Field>
              <Field label="Service">
                <input
                  name="service"
                  required
                  value={form.service}
                  onChange={(event) => change({ service: event.target.value })}
                  placeholder="e.g. Brake inspection"
                  className={`h-11 ${field}`}
                />
              </Field>
              <Field label="Date">
                <input
                  type="date"
                  name="date"
                  required
                  min={now.date}
                  value={date}
                  onChange={(event) => changeDate(event.target.value)}
                  className={`h-11 ${field}`}
                />
              </Field>
              <Field label="Odometer in km (optional)">
                <input
                  type="number"
                  name="odometer"
                  min="0"
                  inputMode="numeric"
                  value={form.odometer}
                  onChange={(event) => change({ odometer: event.target.value })}
                  placeholder="e.g. 45200"
                  className={`h-11 ${field}`}
                />
              </Field>
            </div>

            <fieldset>
              <legend className={fieldLabel}>Time</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {timeSlots.map((slot) => (
                  <Choice
                    key={slot}
                    name="time"
                    value={slot}
                    label={formatTime(slot)}
                    disabled={closedTimes.includes(slot)}
                    checked={time === slot}
                    onChange={() => change({ time: slot })}
                  />
                ))}
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                Slots with a line through them are taken{date === now.date && " or have passed"}.
              </p>
            </fieldset>

            <fieldset>
              <legend className={fieldLabel}>Service type</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {serviceTypes.map((type) => (
                  <Choice
                    key={type}
                    name="serviceType"
                    value={type}
                    label={type}
                    checked={form.serviceType === type}
                    onChange={() => change({ serviceType: type })}
                  />
                ))}
              </div>
            </fieldset>

            <label className={`flex flex-1 flex-col ${fieldLabel}`}>
              What should we look at?
              <textarea
                name="concern"
                required
                value={form.concern}
                onChange={(event) => change({ concern: event.target.value })}
                placeholder="Describe the problem and when it happens"
                className={`mt-2 min-h-44 flex-1 resize-y py-3 ${field}`}
              />
            </label>
          </section>

          <CustomerCalendar
            month={month}
            onMonthChange={setPickedMonth}
            today={now.date}
            selectedDate={date}
            onSelect={changeDate}
            bookedDates={new Set(upcoming.map((booking) => booking.date))}
          />
          <CustomerShopCard />

          {/* Right under the form on small screens, in the side column on wide ones. */}
          <div className="max-xl:order-first max-xl:row-start-2 md:col-span-2 xl:col-span-1">
            <button
              type="submit"
              className={`flex h-13 w-full items-center justify-center gap-3 rounded-lg ${yellowButton} ${focusRing}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-5"
              >
                <path d="M4 5h16v16H4zM4 10h16M8 2v5M16 2v5" />
              </svg>
              {editing ? "Save changes" : "Book appointment"}
            </button>
            <div className="mt-4 flex gap-4 text-sm font-medium">
              {!editing && (
                <button
                  type="button"
                  onClick={keepDraft}
                  className={`h-12 flex-1 rounded-lg ${outlineButton} ${focusRing}`}
                >
                  Save draft
                </button>
              )}
              <button
                type="button"
                onClick={cancelForm}
                className={`h-12 flex-1 rounded-lg ${outlineButton} ${focusRing}`}
              >
                Cancel
              </button>
            </div>
            <p
              ref={messageRef}
              role="status"
              tabIndex={-1}
              className="mt-3 min-h-5 text-sm text-ink-soft outline-none"
            >
              {message}
            </p>
          </div>
        </form>

        {upcoming.length > 0 && (
          <section className={`mt-5 p-5 sm:p-7 ${card}`}>
            <h2 className="font-semibold">Upcoming bookings</h2>
            {/* TODO: remove this note once bookings are saved in the database. */}
            <p className="mt-1 text-sm text-ink-muted">
              Test mode: bookings only show in this browser.
            </p>
            <ul className="mt-2 divide-y divide-line">
              {upcoming.map((booking) => (
                <Booking
                  key={booking.id}
                  booking={booking}
                  onReschedule={() => reschedule(booking.id)}
                  onCancel={() => cancelBooking(booking)}
                />
              ))}
            </ul>
          </section>
        )}
      </main>

      <CustomerChat ref={chatRef} user={user} advisor={advisor} bills={bills} />
    </div>
  );
}

function Booking({ booking, onReschedule, onCancel }) {
  // null until Cancel is first pressed, so only "Keep it" moves the focus back.
  const [isAsking, setIsAsking] = useState(null);
  const { car, service, date, time, status } = booking;
  const [month, day] = formatDay(date).split(" ");
  const name = `${service}, ${formatDay(date)}`;
  const button = `h-11 rounded-full px-5 ${focusRing}`;

  return (
    <li className="flex flex-wrap items-center gap-4 py-4 last:pb-0">
      <p className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand text-xs leading-tight font-semibold text-black">
        {month} <span className="text-lg font-bold">{day}</span>
      </p>
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-semibold wrap-break-word">{service}</p>
        <p className="text-sm wrap-break-word text-ink-muted">
          {formatTime(time)} · {car}
        </p>
        <p className="mt-0.5 text-sm text-accent">
          {status === "Pending" ? "Waiting for the shop to confirm" : status}
        </p>
      </div>
      {openStatuses.includes(status) && (
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          {isAsking ? (
            <>
              <p>Cancel this booking?</p>
              <button
                type="button"
                autoFocus
                onClick={() => setIsAsking(false)}
                className={`${outlineButton} ${button}`}
              >
                Keep it
              </button>
              <button
                type="button"
                onClick={onCancel}
                className={`cursor-pointer bg-red-700 font-semibold text-white transition-colors hover:bg-red-800 ${button}`}
              >
                Yes, cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                aria-label={`Reschedule ${name}`}
                onClick={onReschedule}
                className={`${outlineButton} ${button}`}
              >
                Reschedule
              </button>
              <button
                type="button"
                aria-label={`Cancel ${name}`}
                autoFocus={isAsking === false}
                onClick={() => setIsAsking(true)}
                className={`${outlineButton} ${button}`}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function Field({ label, children }) {
  return (
    <label className={`block min-w-0 ${fieldLabel}`}>
      <span className="mb-2 block">{label}</span>
      {children}
    </label>
  );
}

// A radio button that looks like a button.
function Choice({ label, disabled = false, ...input }) {
  return (
    <label
      className={`relative flex h-11 items-center rounded-lg border border-card-line px-4 text-sm font-semibold transition-colors has-checked:border-brand has-checked:bg-brand has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
        disabled
          ? "text-ink-muted line-through opacity-70"
          : "cursor-pointer bg-control not-has-checked:hover:bg-control-hover"
      }`}
    >
      <input
        type="radio"
        required
        disabled={disabled}
        className="absolute inset-0 cursor-[inherit] opacity-0"
        {...input}
      />
      {label}
    </label>
  );
}

// Today, or tomorrow when today's last slot has passed.
function getFirstDate(now) {
  if (timeSlots.some((slot) => slot > now.time)) return now.date;
  const tomorrow = new Date(now.date);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
}

// The slots that can't be picked on a date: the booked ones, and today's past
// ones. Cancelled and rescheduled bookings free their slot.
function getClosedTimes(bookings, date, now) {
  const taken = bookings
    .filter(
      (booking) => booking.date === date && !["Cancelled", "Rescheduled"].includes(booking.status),
    )
    .map(({ time }) => time);
  const passed = date === now.date ? timeSlots.filter((slot) => slot <= now.time) : [];
  return [...taken, ...passed];
}

// "15:00" becomes "3:00 PM".
function formatTime(time) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}
