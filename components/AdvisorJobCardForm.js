"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import AdvisorChat from "@/components/AdvisorChat";
import AdvisorTopBar from "@/components/AdvisorTopBar";
import {
  Icon,
  Select,
  card,
  field,
  focusRing,
  plainButton,
  yellowButton,
} from "@/components/JobCardParts";
import { bodyTypes } from "@/lib/carBodies";
import {
  approvalStatuses,
  createJobCard,
  formatJobNumber,
  formatMoney,
  getNextId,
  getSubtotal,
  getToday,
  getTotals,
  includesText,
  jobStatuses,
  priorities,
  taskStatuses,
  teamLeaders,
  technicians,
  transmissions,
  updateJobCard,
  useJobCards,
} from "@/lib/jobCards";
import { serviceTypes } from "@/lib/walkIn";

// The form is split into steps so each one fits on a screen without a long
// scroll. The optional steps can be filled in later, from the Edit button.
const steps = [
  { title: "Customer & Vehicle" },
  { title: "Job & Complaint" },
  { title: "Tasks & Parts", optional: true },
  { title: "Inspection & Completion", optional: true },
];

const requiredFields = [
  ["customerName", "contactNumber", "vehicleMake", "vehicleModel", "plate", "bodyType"],
  ["dateCreated", "serviceType", "problem"],
];

// What a registered car fills in on the form.
const knownFields = [
  "customerName",
  "contactNumber",
  "address",
  "vehicleMake",
  "vehicleModel",
  "plate",
  "color",
  "transmission",
  "bodyType",
];

const jobCardsPath = "/service-advisor/job-cards";

// Makes a new job card, or edits the one with editId. registeredVehicles are the
// cars the shop already knows, and initialPlate picks one of them to start with.
export default function AdvisorJobCardForm({ user, editId, registeredVehicles = [], initialPlate }) {
  const jobCards = useJobCards();
  const editing = jobCards?.find(({ id }) => id === editId);
  const title = editId ? "Edit Job Card" : "New Job Card";

  // The saved job cards are only known in the browser, so the first paint has
  // no form yet.
  if (!jobCards || (editId && !editing)) {
    return (
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <p role="status" className="mt-6 text-sm text-ink-muted">
          {jobCards ? "This job card isn’t saved in this browser." : "Loading"}
        </p>
        <Link href={jobCardsPath} className={`mt-5 w-fit ${plainButton}`}>
          <Icon name="back" />
          Job Cards
        </Link>
      </main>
    );
  }

  // The newest details of a car come first.
  const knownVehicles = [...jobCards, ...registeredVehicles];
  const startingVehicle =
    initialPlate && knownVehicles.find(({ plate }) => isSamePlate(plate, initialPlate));

  return (
    <Form
      user={user}
      title={title}
      editing={editing}
      nextId={getNextId(jobCards)}
      knownVehicles={knownVehicles}
      startingVehicle={startingVehicle}
    />
  );
}

function Form({ user, title, editing, nextId, knownVehicles, startingVehicle }) {
  const router = useRouter();
  const formRef = useRef(null);
  const [step, setStep] = useState(0);
  const [search, setSearch] = useState("");
  const [loadedVehicle, setLoadedVehicle] = useState(startingVehicle);
  const [job, setJob] = useState(
    // Job cards saved before body types existed need the empty one.
    () => editing ? { bodyType: "", ...editing } : { ...createEmptyJob(), ...getKnownDetails(startingVehicle) },
  );

  const isLastStep = step === steps.length - 1;
  const totals = getTotals(job);
  const backHref = editing ? `${jobCardsPath}/view?id=${formatJobNumber(editing.id)}` : jobCardsPath;

  function change(changes) {
    setJob((current) => ({ ...current, ...changes }));
  }

  // Connects a field to the job card: <input {...bind("plate")} />
  function bind(name) {
    return {
      name,
      value: job[name],
      onChange: (event) => change({ [name]: event.target.value }),
    };
  }

  function goToStep(newStep) {
    flushSync(() => setStep(newStep));
    formRef.current.querySelector("[data-step]:not([hidden]) h2").focus({ preventScroll: true });
    formRef.current.scrollIntoView({ block: "nearest" });
  }

  // Shows the first problem in the given steps, opening its step if needed.
  function checkSteps(numbers) {
    for (const number of numbers) {
      const fields = formRef.current.querySelectorAll(
        `[data-step="${number}"] :is(input, select, textarea)`,
      );
      const problem = [...fields].find((element) => !element.checkValidity());
      if (problem) {
        if (number !== step) flushSync(() => setStep(number));
        problem.reportValidity();
        return false;
      }
    }
    return true;
  }

  function save() {
    if (!checkSteps(steps.keys())) return;
    const details = cleanJob(job);
    if (editing) updateJobCard(editing.id, details);
    const id = editing ? editing.id : createJobCard(details);
    router.push(`${jobCardsPath}/view?id=${formatJobNumber(id)}`);
  }

  // Runs for the yellow button and when Enter is pressed in a field.
  function submit(event) {
    event.preventDefault();
    if (isLastStep) save();
    else if (checkSteps([step])) goToStep(step + 1);
  }

  function pickVehicle(vehicle) {
    change(getKnownDetails(vehicle));
    setLoadedVehicle(vehicle);
    setSearch("");
    goToStep(0);
  }

  // Runs when the advisor leaves the name or plate field. It only fills in empty
  // fields, so it never replaces something already typed.
  function fillFromKnown(matches) {
    const plates = new Set(matches.map(({ plate }) => simplifyPlate(plate)));
    // A customer with two cars has to be picked from the search instead.
    if (editing || plates.size !== 1) return;
    const known = Object.entries(getKnownDetails(matches[0]));
    const missing = known.filter(([name, value]) => value && !job[name].trim());
    if (missing.length === 0) return;
    change(Object.fromEntries(missing));
    setLoadedVehicle(matches[0]);
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-5 pb-24 text-ink sm:px-7">
      <AdvisorTopBar title={title} user={user} search={search} onSearch={setSearch} />

      {search.trim() && (
        <SearchResults vehicles={findVehicles(knownVehicles, search)} onPick={pickVehicle} />
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={backHref} className={plainButton}>
          <Icon name="back" />
          {editing ? formatJobNumber(editing.id) : "Job Cards"}
        </Link>
        <p className="text-sm text-ink-muted">
          Fields marked <Star /> are required.
        </p>
      </div>

      <form ref={formRef} noValidate onSubmit={submit} className={`mt-4 scroll-mt-4 ${card}`}>
        <StepTabs current={step} job={job} onSelect={goToStep} />

        <Step number={0} current={step}>
          <Section title="Customer Information">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Field label="Customer Name" required>
                <input
                  required
                  autoComplete="off"
                  onBlur={() =>
                    fillFromKnown(
                      knownVehicles.filter(
                        ({ customerName }) =>
                          customerName.toLowerCase() === job.customerName.trim().toLowerCase(),
                      ),
                    )
                  }
                  className={`h-11 ${field}`}
                  {...bind("customerName")}
                />
              </Field>
              <Field label="Contact Number" required>
                <span className="relative block">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base sm:text-sm">
                    +63
                  </span>
                  <input
                    type="tel"
                    required
                    autoComplete="off"
                    pattern="9[0-9]{9}"
                    title="Enter the 10 digits after +63, starting with 9"
                    placeholder="9XXXXXXXXX"
                    className={`h-11 ${field} pl-13`}
                    {...bind("contactNumber")}
                    onChange={(event) => change({ contactNumber: cleanPhone(event.target.value) })}
                  />
                </span>
              </Field>
              <Field label="Address" className="sm:col-span-2 xl:col-span-1">
                <input autoComplete="off" className={`h-11 ${field}`} {...bind("address")} />
              </Field>
            </div>
            <div role="status">
              {loadedVehicle && (
                <p className="mt-4 rounded-lg border border-brand/60 bg-brand/20 px-4 py-2.5 text-sm text-accent">
                  {loadedVehicle.customerName} ({loadedVehicle.plate}) is already registered. Existing
                  contact and vehicle details were loaded.
                </p>
              )}
            </div>
          </Section>

          <Section title="Vehicle Information">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              <Field label="Vehicle Make" required>
                <input required className={`h-11 ${field}`} {...bind("vehicleMake")} />
              </Field>
              <Field label="Vehicle Model" required>
                <input required className={`h-11 ${field}`} {...bind("vehicleModel")} />
              </Field>
              <Field label="Body Type" required>
                <Select required options={bodyTypes} emptyOption="Select" {...bind("bodyType")} />
              </Field>
              <Field label="Plate Number" required>
                <input
                  required
                  autoComplete="off"
                  placeholder="ABC 1234"
                  onBlur={() =>
                    fillFromKnown(
                      knownVehicles.filter(({ plate }) => isSamePlate(plate, job.plate)),
                    )
                  }
                  className={`h-11 uppercase placeholder:normal-case ${field}`}
                  {...bind("plate")}
                />
              </Field>
              <Field label="Vehicle Color">
                <input className={`h-11 ${field}`} {...bind("color")} />
              </Field>
              <Field label="Mileage (km)">
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  className={`h-11 ${field}`}
                  {...bind("mileage")}
                />
              </Field>
              <Field label="Transmission Type">
                <Select
                  options={transmissions}
                  emptyOption="Not set"
                  {...bind("transmission")}
                />
              </Field>
            </div>
          </Section>
        </Step>

        <Step number={1} current={step}>
          <Section title="Job Information">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
              <Field label="Job Card Number">
                <input
                  disabled
                  value={formatJobNumber(editing?.id ?? nextId)}
                  className={`h-11 ${field}`}
                />
              </Field>
              <Field label="Date Created" required>
                <input
                  type="date"
                  required
                  max={getToday()}
                  className={`h-11 ${field}`}
                  {...bind("dateCreated")}
                />
              </Field>
              <Field label="Service Type" required>
                <Select
                  required
                  options={serviceTypes}
                  emptyOption="Select"
                  {...bind("serviceType")}
                />
              </Field>
              <Field label="Job Priority" required>
                <Select options={priorities} {...bind("priority")} />
              </Field>
              <Field label="Job Status" required>
                <Select options={jobStatuses} {...bind("status")} />
              </Field>
            </div>
          </Section>

          <Section title="Customer Complaint">
            <Field label="Reported Vehicle Problem" required>
              <input
                required
                placeholder="e.g. Loud noise from the engine"
                className={`h-11 ${field}`}
                {...bind("problem")}
              />
            </Field>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <Field label="Customer Description">
                <TextArea
                  placeholder="When it happens, in the customer’s words"
                  {...bind("description")}
                />
              </Field>
              <Field label="Initial Inspection Notes">
                <TextArea {...bind("initialInspection")} />
              </Field>
            </div>
          </Section>
        </Step>

        <Step number={2} current={step}>
          <TasksSection
            tasks={job.tasks}
            total={totals.labor}
            onChange={(tasks) => change({ tasks })}
          />
          <PartsSection
            parts={job.parts}
            total={totals.parts}
            onChange={(parts) => change({ parts })}
          />
        </Step>

        <Step number={3} current={step}>
          <Section title="Inspection and Approval">
            <div className="grid gap-4 lg:grid-cols-2">
              <Field label="Technician Findings">
                <TextArea {...bind("technicianFindings")} />
              </Field>
              <Field label="Additional Repair Recommendations">
                <TextArea {...bind("recommendations")} />
              </Field>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Customer Approval Status">
                <Select options={approvalStatuses} {...bind("customerApproval")} />
              </Field>
              {/* TODO: let the Team Leader's account fill in these two. */}
              <Field label="Final Inspection Result">
                <input disabled value={job.inspectionResult} className={`h-11 ${field}`} />
              </Field>
              <Field label="Team Leader Inspection" className="sm:col-span-2">
                <input
                  disabled
                  value={job.teamLeaderInspection || "Only the Team Leader can fill this in"}
                  className={`h-11 ${field}`}
                />
              </Field>
            </div>
          </Section>

          <Section title="Completion Details">
            <div className="grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
              <div className="grid content-start gap-4 sm:grid-cols-3">
                <Field label="Repair Start Date">
                  <input type="date" className={`h-11 ${field}`} {...bind("startDate")} />
                </Field>
                <Field label="Completion Date">
                  <input
                    type="date"
                    min={job.startDate}
                    className={`h-11 ${field}`}
                    {...bind("completionDate")}
                  />
                </Field>
                <Field label="Additional Charges (₱)">
                  <MoneyInput {...bind("additionalCharges")} />
                </Field>
              </div>
              <dl className="space-y-1.5 text-sm">
                <TotalRow label="Total Labor Cost" amount={totals.labor} />
                <TotalRow label="Total Parts Cost" amount={totals.parts} />
                <TotalRow label="Additional Charges" amount={totals.additional} />
              </dl>
            </div>
          </Section>
        </Step>

        <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4 sm:px-6">
          <div className="mr-auto">
            <p className="text-xs text-ink-muted">Total Repair Cost</p>
            <p className="text-lg font-bold">{formatMoney(totals.total)}</p>
          </div>
          {step === 0 ? (
            <Link href={backHref} className={plainButton}>
              Cancel
            </Link>
          ) : (
            <button type="button" onClick={() => goToStep(step - 1)} className={plainButton}>
              Back
            </button>
          )}
          {/* The rest is optional, so the job card can be saved early. */}
          {!isLastStep && (editing || step > 0) && (
            <button type="button" onClick={save} className={plainButton}>
              {editing ? "Save changes" : "Create Job Card"}
            </button>
          )}
          <button type="submit" className={yellowButton}>
            {!isLastStep ? "Next" : editing ? "Save changes" : "Create Job Card"}
          </button>
        </div>
      </form>

      <AdvisorChat />
    </main>
  );
}

function StepTabs({ current, job, onSelect }) {
  return (
    <nav aria-label="Job card steps" className="border-b border-line p-3 sm:px-6">
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {steps.map(({ title, optional }, index) => {
          const isCurrent = index === current;
          const isDone = !optional && requiredFields[index].every((name) => job[name].trim());
          return (
            <li key={title}>
              <button
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => onSelect(index)}
                className={`flex h-full w-full cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center transition-colors lg:flex-row lg:gap-3 lg:px-3 lg:text-left ${
                  isCurrent ? "bg-brand/15" : "hover:bg-control-hover"
                } ${focusRing}`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                    isCurrent
                      ? "bg-brand text-black"
                      : isDone
                        ? "bg-ready text-ready-ink"
                        : "border border-card-line"
                  }`}
                >
                  {isDone && !isCurrent ? <Icon name="check" /> : index + 1}
                </span>
                <span className="min-w-0 text-[11px] leading-tight sm:text-sm">
                  <span className={isCurrent ? "font-semibold" : ""}>{title}</span>
                  {optional ? (
                    <span className="block text-[11px] text-ink-muted sm:text-xs">Optional</span>
                  ) : (
                    isDone && <span className="sr-only"> (done)</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Hidden steps stay on the page, so nothing typed in them is lost.
function Step({ number, current, children }) {
  return (
    <div data-step={number} hidden={number !== current} className="divide-y divide-line">
      {children}
    </div>
  );
}

function Section({ title, action, children }) {
  return (
    <section className="p-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 tabIndex={-1} className="font-semibold outline-none">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function TasksSection({ tasks, total, onChange }) {
  const row = useRows(tasks, onChange);

  return (
    <Section
      title="Repair Tasks"
      action={
        <AddButton
          onClick={() =>
            row.add({ name: "", technician: "", teamLeader: "", laborCost: "", status: "Pending" })
          }
        >
          Add Task
        </AddButton>
      }
    >
      <datalist id="technicians">
        {technicians.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <datalist id="team-leaders">
        {teamLeaders.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {tasks.length === 0 && <p className="text-sm text-ink-muted">No repair tasks yet.</p>}
      <ul className="space-y-5 xl:space-y-3">
        {tasks.map((task, index) => (
          <li
            key={task.id}
            className="relative grid grid-cols-2 items-end gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_7.5rem_9rem_auto]"
          >
            <Field label="Task Description" hideLabel={index > 0} required className="col-span-2 max-xl:pr-13 xl:col-span-1">
              <input
                required
                autoFocus={task.isNew}
                className={`h-11 ${field}`}
                {...row.bind(task, "name")}
              />
            </Field>
            <Field label="Technician" hideLabel={index > 0}>
              <input
                list="technicians"
                autoComplete="off"
                className={`h-11 ${field}`}
                {...row.bind(task, "technician")}
              />
            </Field>
            <Field label="Team Leader" hideLabel={index > 0}>
              <input
                list="team-leaders"
                autoComplete="off"
                className={`h-11 ${field}`}
                {...row.bind(task, "teamLeader")}
              />
            </Field>
            <Field label="Labor Cost (₱)" hideLabel={index > 0}>
              <MoneyInput {...row.bind(task, "laborCost")} />
            </Field>
            <Field label="Task Status" hideLabel={index > 0}>
              <Select options={taskStatuses} {...row.bind(task, "status")} />
            </Field>
            <RemoveButton label={`Remove task ${index + 1}`} onClick={() => row.remove(task)} />
          </li>
        ))}
      </ul>
      <SectionTotal label="Labor" amount={total} />
    </Section>
  );
}

function PartsSection({ parts, total, onChange }) {
  const row = useRows(parts, onChange);

  return (
    <Section
      title="Spare Parts and Materials"
      action={
        <AddButton
          onClick={() => row.add({ name: "", partNumber: "", quantity: "1", unitPrice: "" })}
        >
          Add Part
        </AddButton>
      }
    >
      {parts.length === 0 && <p className="text-sm text-ink-muted">No parts yet.</p>}
      <ul className="space-y-5 xl:space-y-3">
        {parts.map((part, index) => (
          <li
            key={part.id}
            className="relative grid grid-cols-2 items-end gap-3 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_6rem_7.5rem_8rem_auto]"
          >
            <Field label="Part Name" hideLabel={index > 0} required className="col-span-2 max-xl:pr-13 xl:col-span-1">
              <input
                required
                autoFocus={part.isNew}
                className={`h-11 ${field}`}
                {...row.bind(part, "name")}
              />
            </Field>
            <Field label="Part Number" hideLabel={index > 0}>
              <input className={`h-11 ${field}`} {...row.bind(part, "partNumber")} />
            </Field>
            <Field label="Quantity" hideLabel={index > 0} required>
              <input
                type="number"
                required
                min="1"
                inputMode="numeric"
                className={`h-11 ${field}`}
                {...row.bind(part, "quantity")}
              />
            </Field>
            <Field label="Unit Price (₱)" hideLabel={index > 0}>
              <MoneyInput {...row.bind(part, "unitPrice")} />
            </Field>
            <p className="flex h-11 items-center text-sm font-semibold wrap-anywhere">
              <span className="sr-only">Subtotal </span>
              {formatMoney(getSubtotal(part))}
            </p>
            <RemoveButton label={`Remove part ${index + 1}`} onClick={() => row.remove(part)} />
          </li>
        ))}
      </ul>
      <SectionTotal label="Parts" amount={total} />
    </Section>
  );
}

// Adding, changing and removing the rows of a list.
function useRows(rows, onChange) {
  return {
    add: (row) => onChange([...rows, { ...row, id: createId(), isNew: true }]),
    remove: (row) => onChange(rows.filter(({ id }) => id !== row.id)),
    bind: (row, name) => ({
      value: row[name],
      onChange: (event) =>
        onChange(
          rows.map((other) =>
            other.id === row.id ? { ...other, [name]: event.target.value } : other,
          ),
        ),
    }),
  };
}

function AddButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className={plainButton}>
      <Icon name="plus" />
      {children}
    </button>
  );
}

function RemoveButton({ label, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title="Remove"
      onClick={onClick}
      className={`flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-control-hover hover:text-ink max-xl:absolute max-xl:top-6.5 max-xl:right-0 ${focusRing}`}
    >
      <Icon name="trash" />
    </button>
  );
}

function SectionTotal({ label, amount }) {
  return (
    <p className="mt-3 text-right text-sm text-ink-soft">
      {label} <span className="ml-1 font-semibold text-ink">{formatMoney(amount)}</span>
    </p>
  );
}

function TotalRow({ label, amount }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd>{formatMoney(amount)}</dd>
    </div>
  );
}

// hideLabel hides the label on wide screens, where the rows of a list line up
// under the labels of the first one.
function Field({ label, required = false, hideLabel = false, className = "", children }) {
  return (
    <label className={`block min-w-0 text-sm text-ink-soft ${className}`}>
      <span className={`mb-1.5 block ${hideLabel ? "xl:sr-only" : ""}`}>
        {label} {required && <Star />}
      </span>
      {children}
    </label>
  );
}

function Star() {
  return <span className="text-orange-400 in-data-[theme=light]:text-orange-800">*</span>;
}

function TextArea(props) {
  return <textarea rows={4} className={`block resize-y py-2.5 ${field}`} {...props} />;
}

function MoneyInput(props) {
  return (
    <input
      type="number"
      min="0"
      step="0.01"
      inputMode="decimal"
      placeholder="0"
      className={`h-11 ${field}`}
      {...props}
    />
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
            <span className="font-semibold">{vehicle.customerName}</span>
            <span className="text-ink-muted">
              {" "}
              · {vehicle.vehicleMake} {vehicle.vehicleModel} · {vehicle.plate}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function createEmptyJob() {
  return {
    dateCreated: getToday(),
    serviceType: "",
    priority: "Normal",
    status: "Pending",
    customerName: "",
    contactNumber: "",
    address: "",
    vehicleMake: "",
    vehicleModel: "",
    plate: "",
    color: "",
    mileage: "",
    transmission: "",
    bodyType: "",
    problem: "",
    description: "",
    initialInspection: "",
    tasks: [],
    parts: [],
    technicianFindings: "",
    teamLeaderInspection: "",
    recommendations: "",
    inspectionResult: "Not inspected",
    customerApproval: "Pending",
    startDate: "",
    completionDate: "",
    additionalCharges: "",
  };
}

// Trims the text and turns the typed amounts into numbers before saving.
function cleanJob(job) {
  const trimmed = trimTexts(job);
  return {
    ...trimmed,
    plate: trimmed.plate.toUpperCase(),
    additionalCharges: Number(job.additionalCharges),
    tasks: job.tasks.map(({ isNew, ...task }) => ({
      ...trimTexts(task),
      laborCost: Number(task.laborCost),
    })),
    parts: job.parts.map(({ isNew, ...part }) => ({
      ...trimTexts(part),
      quantity: Number(part.quantity),
      unitPrice: Number(part.unitPrice),
    })),
  };
}

function trimTexts(object) {
  return Object.fromEntries(
    Object.entries(object).map(([name, value]) => [
      name,
      typeof value === "string" ? value.trim() : value,
    ]),
  );
}

// The details of a registered car that the form can use. Unknown ones are left out.
function getKnownDetails(vehicle) {
  if (!vehicle) return {};
  return Object.fromEntries(
    knownFields.filter((name) => vehicle[name]).map((name) => [name, vehicle[name]]),
  );
}

// Each car once, with its newest details.
function findVehicles(vehicles, search) {
  const byPlate = new Map();
  for (const vehicle of vehicles) {
    const plate = simplifyPlate(vehicle.plate);
    if (!byPlate.has(plate) && includesText([vehicle.customerName, vehicle.plate], search)) {
      byPlate.set(plate, vehicle);
    }
  }
  return [...byPlate.values()];
}

function isSamePlate(plate, otherPlate) {
  return simplifyPlate(plate) === simplifyPlate(otherPlate);
}

function simplifyPlate(plate) {
  return plate.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// Keeps the 10 digits after +63, so "0917 123 4567" and "+63 917 123 4567" both
// become "9171234567".
function cleanPhone(text) {
  return text.replace(/\D/g, "").replace(/^(63|0)+/, "").slice(0, 10);
}

// Not crypto.randomUUID, which is missing when a phone opens the dev server by IP address.
function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
