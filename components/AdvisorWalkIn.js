"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";
import { conditionChecks, serviceTypes, timeSlots } from "@/lib/walkIn";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton =
  "cursor-pointer bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500";
const card = "rounded-2xl border border-card-line bg-card";
const field = `w-full rounded-lg border border-card-line bg-control px-3 text-base text-ink placeholder:text-ink-muted sm:text-sm ${focusRing}`;
const fieldLabel = "text-sm text-ink-soft";

export default function AdvisorWalkIn({ user, today, appointments, registeredVehicles }) {
  const [search, setSearch] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [car, setCar] = useState("");
  const [registered, setRegistered] = useState(null);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");

  const takenTimes = getTakenTimes(appointments, date);

  function loadVehicle(vehicle) {
    setFirstName(vehicle.firstName);
    setLastName(vehicle.lastName);
    setPhone(cleanPhone(vehicle.phone));
    setCar(`${vehicle.vehicle} · ${vehicle.plate}`);
    setRegistered(vehicle);
    setSearch("");
  }

  // Runs when the advisor leaves the Car field.
  function checkPlate() {
    const match = registeredVehicles.find(({ plate }) => endsWithPlate(car, plate));
    if (match) loadVehicle(match);
  }

  function changeDate(newDate) {
    setDate(newDate);
    if (getTakenTimes(appointments, newDate).includes(time)) setTime("");
  }

  function createJobCard(event) {
    event.preventDefault();
    // TODO: save new FormData(event.currentTarget) to the database.
    setMessage("The form is complete, but job cards can't be saved until the database is connected.");
  }

  function saveDraft() {
    // TODO: save the draft to the database.
    setMessage("Drafts can't be saved until the database is connected.");
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7">
      <AdvisorTopBar title="Walk In" user={user} search={search} onSearch={setSearch} />

      {search.trim() && (
        <SearchResults
          vehicles={registeredVehicles.filter(({ firstName, lastName, plate }) =>
            includesText([`${firstName} ${lastName}`, plate], search),
          )}
          onPick={loadVehicle}
        />
      )}

      <div role="status">
        {registered && (
          <p className="mt-5 rounded-xl border border-brand/60 bg-brand/20 px-4 py-2.5 text-sm text-accent">
            Plate check: <span className="font-mono">{registered.plate}</span> is already
            registered to {registered.firstName} {registered.lastName}. Existing details were loaded.
          </p>
        )}
      </div>

      <form
        onSubmit={createJobCard}
        onChange={() => setMessage("")}
        className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <section className={`flex flex-col gap-7 p-5 sm:p-7 ${card}`}>
          <h2 className="font-semibold">Tell us what the car needs</h2>

          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <div className="grid grid-cols-2 gap-4">
              <Field label="First Name">
                <input
                  name="firstName"
                  required
                  autoComplete="off"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className={`h-11 ${field}`}
                />
              </Field>
              <Field label="Last Name">
                <input
                  name="lastName"
                  required
                  autoComplete="off"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className={`h-11 ${field}`}
                />
              </Field>
            </div>
            <Field label="Phone Number">
              <span className="relative block">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-ink sm:text-sm">
                  +63
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="off"
                  pattern="9[0-9]{9}"
                  title="Enter the 10 digits after +63, starting with 9"
                  value={phone}
                  onChange={(event) => setPhone(cleanPhone(event.target.value))}
                  placeholder="9XXXXXXXXX"
                  className={`h-11 ${field} pl-13`}
                />
              </span>
            </Field>
            <Field label="Car">
              <input
                name="car"
                required
                value={car}
                onChange={(event) => {
                  setCar(event.target.value);
                  setRegistered(null);
                }}
                onBlur={checkPlate}
                placeholder="Make, model and plate number"
                className={`h-11 ${field}`}
              />
            </Field>
            <Field label="Service">
              <input
                name="service"
                required
                placeholder="e.g. Brake inspection"
                className={`h-11 ${field}`}
              />
            </Field>
            <Field label="Date">
              <input
                type="date"
                name="date"
                required
                min={today}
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
                  disabled={takenTimes.includes(slot)}
                  checked={time === slot}
                  onChange={() => setTime(slot)}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-muted">Slots with a line through them are taken.</p>
          </fieldset>

          <fieldset>
            <legend className={fieldLabel}>Service type</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {serviceTypes.map((type) => (
                <Choice key={type} name="serviceType" value={type} label={type} />
              ))}
            </div>
          </fieldset>

          <label className={`flex flex-1 flex-col ${fieldLabel}`}>
            What should we look at?
            <textarea
              name="concern"
              required
              placeholder="Describe the problem and when it happens"
              className={`mt-2 min-h-44 flex-1 resize-y py-3 ${field}`}
            />
          </label>
        </section>

        <div className="grid content-start gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <fieldset className={`p-5 ${card}`}>
            {/* float keeps the legend inside the card instead of on its border. */}
            <legend className="float-left mb-3 w-full font-semibold">Condition checklist</legend>
            <div className="clear-both">
              {conditionChecks.map((check) => (
                <label key={check} className="flex cursor-pointer items-center gap-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    name="condition"
                    value={check}
                    className={`size-4.5 shrink-0 cursor-pointer accent-brand ${focusRing}`}
                  />
                  {check}
                </label>
              ))}
            </div>
          </fieldset>

          <section className={`p-5 ${card}`}>
            <h2 className="font-semibold">Intake photos</h2>
            <div className="mt-3 space-y-3">
              <PhotoInput name="frontPhoto" label="Front photo" />
              <PhotoInput name="damagePhoto" label="Damage photo" />
            </div>
          </section>

          <div className="sm:col-span-2 xl:col-span-1">
            <div className="flex flex-wrap gap-2.5 text-sm">
              <button
                type="submit"
                className={`h-11 rounded-full px-5 ${yellowButton} ${focusRing}`}
              >
                Create job card
              </button>
              <button
                type="button"
                onClick={saveDraft}
                className={`h-11 cursor-pointer rounded-full border border-ink-muted px-5 transition-colors hover:bg-control-hover ${focusRing}`}
              >
                Save draft
              </button>
            </div>
            <p role="status" className="mt-3 pr-16 text-sm text-ink-soft">
              {message}
            </p>
          </div>
        </div>
      </form>

      <AdvisorChat />
    </main>
  );
}

// Registered cars that match the search at the top. Picking one fills in the form.
function SearchResults({ vehicles, onPick }) {
  if (vehicles.length === 0) {
    return (
      <p role="status" className={`mt-5 px-4 py-3 text-sm text-ink-muted ${card}`}>
        No registered customer or plate matches your search
      </p>
    );
  }

  return (
    <ul aria-label="Search results" className={`mt-5 max-h-60 overflow-y-auto p-1.5 ${card}`}>
      {vehicles.map((vehicle) => (
        <li key={vehicle.plate}>
          <button
            type="button"
            onClick={() => onPick(vehicle)}
            className={`w-full cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-control-hover ${focusRing}`}
          >
            <span className="font-semibold">
              {vehicle.firstName} {vehicle.lastName}
            </span>
            <span className="text-ink-muted">
              {" "}
              · {vehicle.vehicle} · {vehicle.plate}
            </span>
          </button>
        </li>
      ))}
    </ul>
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

function PhotoInput({ name, label }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  function showPreview(file) {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  function removePhoto() {
    inputRef.current.value = "";
    showPreview(null);
    inputRef.current.focus();
  }

  return (
    <div className="relative">
      <label className="relative flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-ink-muted text-sm text-ink-soft transition-colors hover:bg-control-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
        <input
          ref={inputRef}
          type="file"
          name={name}
          accept="image/*"
          onChange={(event) => showPreview(event.target.files[0])}
          className="sr-only"
        />
        {preview && <Image src={preview} alt="" fill unoptimized className="object-cover" />}
        <span className={preview ? "absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-1 text-xs text-white" : ""}>
          {label}
        </span>
      </label>
      {preview && (
        <button
          type="button"
          aria-label={`Remove ${label.toLowerCase()}`}
          onClick={removePhoto}
          className={`absolute top-2 right-2 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white hover:bg-black ${focusRing}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            className="size-4"
          >
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
      )}
    </div>
  );
}

// Keeps the 10 digits after +63, so "0917 123 4567" and "+63 917 123 4567" both
// become "9171234567".
function cleanPhone(text) {
  return text.replace(/\D/g, "").replace(/^(63|0)+/, "").slice(0, 10);
}

// Times already booked on a date. Cancelled and rescheduled bookings free
// their slot.
function getTakenTimes(appointments, date) {
  return appointments
    .filter(
      (appointment) =>
        appointment.date === date && !["Cancelled", "Rescheduled"].includes(appointment.status),
    )
    .map(({ time }) => time);
}

// True when the text ends with the plate, so "KAD 1375", "kad1375" and
// "Mitsubishi L300 · KAD 1375" all match "KAD 1375".
function endsWithPlate(text, plate) {
  const getWords = (value) => value.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  const words = getWords(text);
  const wanted = getWords(plate).join("");
  return words.some((_, index) => words.slice(index).join("") === wanted);
}

// Spaces are ignored so "KAD1375" finds "KAD 1375".
function includesText(texts, search) {
  const simplify = (text) => text.toLowerCase().replaceAll(" ", "");
  return texts.some((text) => simplify(text).includes(simplify(search)));
}

// "15:00" becomes "3:00 PM".
function formatTime(time) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}
