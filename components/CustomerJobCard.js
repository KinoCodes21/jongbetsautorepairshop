import { getRepairLength } from "@/lib/customerHome";
import { formatJobNumber } from "@/lib/jobCards";

const card = "rounded-2xl border bg-card";

// The job card on the home and billing pages. repairs come from getRepairs.
export default function CustomerJobCard({ bill, repairs }) {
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
