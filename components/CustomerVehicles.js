"use client";

import { useRouter } from "next/navigation";
import { Fragment, useRef, useState } from "react";
import CustomerChat from "@/components/CustomerChat";
import CustomerTopBar from "@/components/CustomerTopBar";
import { bodyTypes } from "@/lib/carBodies";
import { getNotifications, useCustomerBills } from "@/lib/customerBills";
import { findPlate, fuelTypes, removeVehicle, saveVehicle, useVehicles } from "@/lib/vehicles";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton = `cursor-pointer rounded-lg bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`;
const outlineButton = `cursor-pointer rounded-lg border border-ink-muted font-medium transition-colors hover:bg-control-hover ${focusRing}`;
const field = `h-11 w-full rounded-lg border border-card-line bg-control px-3 text-base text-ink placeholder:text-ink-muted sm:text-sm ${focusRing}`;
const fieldLabel = "text-sm text-ink-soft";
const redText = "text-red-400 in-data-[theme=light]:text-red-700";

const emptyVehicle = {
  name: "",
  plate: "",
  odometer: "",
  fuelType: "",
  bodyType: "",
  isPrimary: false,
};

export default function CustomerVehicles({ user, advisor }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  // Changing this gives a fresh form, without what was typed.
  const [formNumber, setFormNumber] = useState(0);
  const [message, setMessage] = useState("");
  const messageRef = useRef(null);
  const chatRef = useRef(null);
  const savedBills = useCustomerBills(user);
  const customer = `${user.firstName} ${user.lastName}`;
  const vehicles = useVehicles(customer, savedBills);

  const bills = savedBills ?? [];
  // The primary vehicle is first, so it opens unless another one was picked.
  const selected = isAdding
    ? undefined
    : (vehicles?.find(({ id }) => id === selectedId) ?? vehicles?.[0]);

  function openForm(id, adding = false) {
    setSelectedId(id);
    setIsAdding(adding);
    setFormNumber(formNumber + 1);
    setMessage("");
  }

  function finish(id, text) {
    openForm(id);
    setMessage(text);
    // The form is replaced, so the keyboard focus moves here.
    messageRef.current.focus();
  }

  function save(details) {
    const id = saveVehicle({ ...details, id: selected?.id, customer });
    finish(id, `${details.name} was ${selected ? "saved" : "added"}.`);
  }

  function remove() {
    removeVehicle(selected);
    finish(null, `${selected.name} was removed.`);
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

      {/* The space at the bottom keeps the chat button off the Save button. */}
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-28 sm:px-7">
        <h1 className="text-2xl font-bold sm:text-3xl">My vehicles</h1>
        <p className="mt-1 text-ink-muted">Add, edit, or remove the cars you bring to the shop.</p>
        {/* TODO: remove this note once vehicles are saved in the database. */}
        <p className="mt-3 text-sm font-medium text-accent">
          Test mode: changes only show in this browser.
        </p>

        {vehicles && (
          <div className="mx-auto mt-5 max-w-[54rem] rounded-2xl border border-card-line bg-card p-5 sm:p-7">
            <section aria-labelledby="vehicles-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="vehicles-title" className="text-lg font-semibold">
                  Owner vehicles
                </h2>
                <button
                  type="button"
                  onClick={() => openForm(null, true)}
                  className={`flex h-11 items-center gap-2 px-4 text-sm ${outlineButton}`}
                >
                  <Icon path="M12 5v14M5 12h14" />
                  Add vehicle
                </button>
              </div>

              {vehicles.length > 0 ? (
                <ul className="mt-5 space-y-3">
                  {vehicles.map((vehicle) => (
                    <Vehicle
                      key={vehicle.id}
                      vehicle={vehicle}
                      isSelected={vehicle.id === selected?.id}
                      onEdit={() => openForm(vehicle.id)}
                    />
                  ))}
                </ul>
              ) : (
                <p className="mt-5 rounded-lg bg-control px-4 py-5 text-sm text-ink-muted">
                  No vehicles yet. Add your first one below.
                </p>
              )}
              <p
                ref={messageRef}
                role="status"
                tabIndex={-1}
                className="mt-2 min-h-5 text-sm text-ink-soft outline-none"
              >
                {message}
              </p>
            </section>

            <VehicleForm
              key={`${selected?.id} ${formNumber}`}
              // Not on the first form, so opening the page doesn't move the focus.
              focusOnOpen={formNumber > 0 && !message}
              vehicle={selected}
              vehicles={vehicles}
              onSave={save}
              onRemove={remove}
              onCancel={() => finish(selected?.id ?? null, "No changes were saved.")}
            />
          </div>
        )}
      </main>

      <CustomerChat ref={chatRef} user={user} advisor={advisor} bills={bills} />
    </div>
  );
}

function Vehicle({ vehicle, isSelected, onEdit }) {
  const { name, plate, bodyType, isPrimary } = vehicle;

  return (
    <li
      className={`flex items-center gap-3 rounded-lg border bg-control py-3 pr-2 pl-4 ${
        isSelected ? "border-l-4 border-accent" : "border-card-line"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="font-semibold wrap-break-word">{name}</p>
        <p className="mt-0.5 text-sm wrap-break-word text-ink-muted">
          {plate}
          {isPrimary && " · Primary"}
        </p>
      </div>
      {bodyType && (
        <span
          className={`rounded-md border px-2.5 py-1 text-xs font-semibold uppercase ${
            isSelected ? "border-brand bg-brand text-black" : "border-ink-muted"
          }`}
        >
          {bodyType}
        </span>
      )}
      <button
        type="button"
        aria-label={`Edit ${name}, ${plate}`}
        aria-current={isSelected ? "true" : undefined}
        onClick={onEdit}
        className={`h-11 cursor-pointer rounded-lg px-3 text-sm font-medium transition-colors hover:bg-control-hover ${
          isSelected ? "text-accent" : "text-ink-soft"
        } ${focusRing}`}
      >
        Edit
      </button>
    </li>
  );
}

// Edits the vehicle, or adds a new one when there is none.
function VehicleForm({ focusOnOpen, vehicle, vehicles, onSave, onRemove, onCancel }) {
  const [form, setForm] = useState(vehicle ?? emptyVehicle);
  // null until Remove is first pressed, so only "Keep it" moves the focus back.
  const [isAsking, setIsAsking] = useState(null);
  const plateRef = useRef(null);

  const others = vehicles.filter(({ id }) => id !== vehicle?.id);
  const isPlateTaken = Boolean(form.plate.trim() && findPlate(others, form.plate));
  // One vehicle is always the primary one, so it is changed by picking another.
  const mustBePrimary = vehicle ? vehicle.isPrimary : vehicles.length === 0;

  function bind(name) {
    return {
      name,
      value: form[name],
      onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    };
  }

  function submit(event) {
    event.preventDefault();
    if (isPlateTaken) {
      plateRef.current.focus();
      return;
    }
    onSave({
      name: form.name.trim(),
      plate: form.plate.trim().toUpperCase(),
      odometer: form.odometer,
      fuelType: form.fuelType,
      bodyType: form.bodyType,
      isPrimary: mustBePrimary || form.isPrimary,
    });
  }

  return (
    <form onSubmit={submit} className="mt-2 border-t border-line pt-6">
      <h2 className="font-semibold">{vehicle ? "Edit vehicle" : "Add vehicle"}</h2>

      <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field label="Vehicle">
          <input
            required
            autoFocus={focusOnOpen}
            pattern=".*\S.*"
            title="Enter the make and model"
            autoComplete="off"
            placeholder="e.g. Toyota Vios"
            className={field}
            {...bind("name")}
          />
        </Field>
        <Field label="Plate number">
          <input
            ref={plateRef}
            required
            pattern=".*[A-Za-z0-9].*"
            title="Enter the plate number"
            autoComplete="off"
            placeholder="e.g. ABC 1234"
            aria-invalid={isPlateTaken}
            aria-describedby="plate-error"
            className={`uppercase placeholder:normal-case ${field}`}
            {...bind("plate")}
          />
          <span id="plate-error" role="alert" className={`mt-1.5 block empty:hidden ${redText}`}>
            {isPlateTaken && "Another vehicle in your list has this plate."}
          </span>
        </Field>
        <Field label="Odometer in km (optional)">
          <input
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="e.g. 45200"
            className={field}
            {...bind("odometer")}
          />
        </Field>
        <Field label="Fuel type">
          <select required className={field} {...bind("fuelType")}>
            <option value="" disabled className="bg-page-from">
              Select
            </option>
            {fuelTypes.map((type) => (
              <option key={type} className="bg-page-from">
                {type}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <fieldset>
          <legend className={fieldLabel}>Vehicle type</legend>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {bodyTypes.map((type) => (
              <label
                key={type}
                className="relative flex h-11 cursor-pointer items-center rounded-lg border border-card-line bg-control px-4 text-sm font-semibold transition-colors not-has-checked:hover:bg-control-hover has-checked:border-brand has-checked:bg-brand has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  required
                  className="absolute inset-0 cursor-[inherit] opacity-0"
                  {...bind("bodyType")}
                  value={type}
                  checked={form.bodyType === type}
                />
                {type}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="sm:max-w-44">
          <label className={`block w-fit ${fieldLabel}`}>
            Primary vehicle
            <input
              type="checkbox"
              role="switch"
              name="isPrimary"
              disabled={mustBePrimary}
              aria-describedby="primary-hint"
              checked={mustBePrimary || form.isPrimary}
              onChange={(event) => setForm({ ...form, isPrimary: event.target.checked })}
              className={`mt-4 block h-6 w-11 appearance-none rounded-full bg-bar transition-colors before:block before:size-5 before:translate-x-0.5 before:translate-y-0.5 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-brand checked:before:translate-x-[1.375rem] enabled:cursor-pointer ${focusRing}`}
            />
          </label>
          <p id="primary-hint" className="mt-2.5 text-xs text-ink-muted">
            {mustBePrimary && vehicles.length > 1
              ? "To change it, turn this on for another vehicle."
              : "Filled in first when you book or ask for a rescue."}
          </p>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3 text-sm">
        {/* The keys stop React from turning one set of buttons into the other. */}
        {isAsking ? (
          <Fragment key="asking">
            <p className="w-full sm:mr-auto sm:w-auto sm:max-w-sm">
              Remove this vehicle? Its job cards and bills will stay.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => setIsAsking(false)}
              className={`h-12 flex-1 px-6 sm:flex-none ${outlineButton}`}
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={onRemove}
              className={`h-12 flex-1 cursor-pointer rounded-lg bg-red-700 px-6 font-semibold text-white transition-colors hover:bg-red-800 sm:flex-none ${focusRing}`}
            >
              Yes, remove
            </button>
          </Fragment>
        ) : (
          <Fragment key="actions">
            {vehicle && (
              <button
                type="button"
                autoFocus={isAsking === false}
                onClick={() => setIsAsking(true)}
                className={`-ml-2 flex h-12 cursor-pointer items-center gap-2 rounded-lg px-2 font-medium transition-colors hover:bg-control-hover max-sm:w-full max-sm:justify-center ${redText} ${focusRing}`}
              >
                <Icon path="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />
                Remove
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              className={`h-12 flex-1 px-6 sm:ml-auto sm:flex-none ${outlineButton}`}
            >
              Cancel
            </button>
            <button type="submit" className={`h-12 flex-1 px-6 sm:flex-none ${yellowButton}`}>
              Save vehicle
            </button>
          </Fragment>
        )}
      </div>
    </form>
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
      className="size-4 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
