"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import LocationDialog from "@/components/LocationDialog";
import RescueLayout from "@/components/RescueLayout";
import RescueMap from "@/components/RescueMap";
import { useCustomerBills } from "@/lib/customerBills";
import {
  createRescue,
  getLatestRescue,
  isActive,
  problems,
  updateRescue,
  useRescues,
} from "@/lib/rescues";
import { formatVehicle, useVehicles } from "@/lib/vehicles";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const field = `w-full rounded-lg border border-card-line bg-control px-3 text-base text-ink placeholder:text-ink-muted sm:text-sm ${focusRing}`;
const fieldLabel = "text-sm text-ink-soft";
const locationButton = `mt-4 flex h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-accent font-semibold text-accent transition-colors hover:bg-control-hover ${focusRing}`;

const pinIcon = "M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12ZM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z";

export default function CustomerRescue({ user, advisor }) {
  const router = useRouter();
  const [edits, setEdits] = useState({});
  const dialogRef = useRef(null);
  const placeRef = useRef(null);
  const rescues = useRescues();
  const savedBills = useCustomerBills(user);
  const bills = savedBills ?? [];

  const customer = `${user.firstName} ${user.lastName}`;
  // The primary vehicle comes first.
  const cars = (useVehicles(customer, savedBills) ?? []).map(formatVehicle);
  const latest = getLatestRescue(rescues, customer);
  // A request the crew is still working on is changed, not sent twice.
  const active = isActive(latest) ? latest : null;

  // What was typed wins over the request being changed.
  const form = {
    car: cars[0] ?? "",
    service: "",
    place: "",
    location: null,
    phone: latest?.phone ?? bills[0]?.job.contactNumber ?? "",
    odometer: "",
    problem: "",
    details: "",
    ...active,
    ...edits,
  };

  function change(changes) {
    setEdits((current) => ({ ...current, ...changes }));
  }

  function send(event) {
    event.preventDefault();
    const details = {
      car: form.car.trim(),
      service: form.service.trim(),
      place: form.place.trim(),
      location: form.location,
      phone: form.phone,
      odometer: form.odometer,
      problem: form.problem,
      details: form.details.trim(),
    };
    if (active) updateRescue(active.id, details);
    else createRescue(customer, details);
    router.push("/customer/rescue/track");
  }

  return (
    <RescueLayout user={user} advisor={advisor} bills={bills}>
      <form
        onSubmit={send}
        className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]"
      >
        <section className="flex flex-col gap-6 rounded-2xl border border-card-line bg-card p-5 sm:p-7">
          <h2 className="font-semibold">
            {active ? "Change your rescue request" : "Tell us what happened"}
          </h2>

          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field label="Car">
              <input
                name="car"
                required
                pattern=".*\S.*"
                title="Enter your car"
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
            <Field label="Service (optional)">
              <input
                name="service"
                value={form.service}
                onChange={(event) => change({ service: event.target.value })}
                placeholder="e.g. Brake inspection"
                className={`h-11 ${field}`}
              />
            </Field>
            <div className="min-w-0">
              <label htmlFor="rescue-place" className={`mb-2 block ${fieldLabel}`}>
                Where are you?
              </label>
              <div className="relative">
                <input
                  ref={placeRef}
                  id="rescue-place"
                  name="place"
                  required
                  pattern=".*\S.*"
                  title="Enter where you are"
                  autoComplete="off"
                  value={form.place}
                  onChange={(event) => {
                    const place = event.target.value;
                    // Emptying the address also removes the pin.
                    change(place ? { place } : { place, location: null });
                  }}
                  placeholder="Street, barangay, city"
                  className={`h-11 pr-12 ${field}`}
                />
                <button
                  type="button"
                  aria-label="Use my location"
                  onClick={() => dialogRef.current.open()}
                  className={`absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center rounded-lg hover:text-accent ${focusRing}`}
                >
                  <Icon path={pinIcon} />
                </button>
              </div>
            </div>
            <Field label="Phone number">
              <span className="relative block">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-ink sm:text-sm">
                  +63
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel-national"
                  pattern="9[0-9]{9}"
                  title="Enter the 10 digits after +63, starting with 9"
                  value={form.phone}
                  onChange={(event) => change({ phone: cleanPhone(event.target.value) })}
                  placeholder="9XXXXXXXXX"
                  className={`h-11 ${field} pl-13`}
                />
              </span>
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
            <legend className={fieldLabel}>What’s wrong with the car?</legend>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {problems.map((problem) => (
                <Choice
                  key={problem}
                  value={problem}
                  checked={form.problem === problem}
                  onChange={() => change({ problem })}
                />
              ))}
            </div>
            <p role="status" className="mt-3 text-sm font-medium empty:hidden">
              {form.problem === "Accident" && "If anyone is hurt, call 911 first."}
            </p>
          </fieldset>

          <label className={`block ${fieldLabel}`}>
            Describe the place (optional)
            <textarea
              name="details"
              value={form.details}
              onChange={(event) => change({ details: event.target.value })}
              placeholder="Landmarks near you, and anything else the crew should know"
              className={`mt-2 block min-h-44 resize-y py-3 ${field}`}
            />
          </label>
        </section>

        <div>
          <RescueMap location={form.location} className="h-64 rounded-lg" />
          {active ? (
            <Link href="/customer/rescue/track" className={locationButton}>
              <Icon path="M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1M4 15h16v6H4z" />
              Track Rescue Team
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => dialogRef.current.open()}
              className={locationButton}
            >
              <Icon path={pinIcon} />
              Use my location
            </button>
          )}
          <button
            type="submit"
            disabled={rescues === null}
            className={`mt-4 flex h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`}
          >
            <Icon path="M12 3 22 21H2zM12 10v5M12 17v1.5" />
            {active ? "Update rescue request" : "Send rescue request"}
          </button>
        </div>
      </form>

      <LocationDialog
        ref={dialogRef}
        onShare={change}
        onTypeAddress={() => {
          // The pin may not match the address they are about to type.
          change({ location: null });
          placeRef.current.focus();
        }}
      />
    </RescueLayout>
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
function Choice({ value, ...input }) {
  return (
    <label className="relative flex h-11 cursor-pointer items-center rounded-lg border border-card-line bg-control px-4 text-sm font-semibold transition-colors not-has-checked:hover:bg-control-hover has-checked:border-brand has-checked:bg-brand has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <input
        type="radio"
        name="problem"
        required
        value={value}
        className="absolute inset-0 cursor-[inherit] opacity-0"
        {...input}
      />
      {value}
    </label>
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
      className="size-5 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}

// Keeps the 10 digits after +63, also when 0912... or +63912... was typed.
function cleanPhone(text) {
  return text.replace(/\D/g, "").replace(/^(63|0)+/, "").slice(0, 10);
}
