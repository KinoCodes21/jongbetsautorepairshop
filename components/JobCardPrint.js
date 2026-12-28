import Image from "next/image";
import {
  formatDate,
  formatJobNumber,
  formatMoney,
  formatPhone,
  getSubtotal,
  getTotals,
} from "@/lib/jobCards";

// The paper version of a job card. It is invisible on screen and is the only
// thing that shows when the page is printed or saved as a PDF.
export default function JobCardPrint({ job }) {
  const totals = getTotals(job);
  const number = formatJobNumber(job.id);

  return (
    <article
      aria-hidden="true"
      className="hidden bg-white font-sans text-[11px] leading-snug text-black [print-color-adjust:exact] print:block"
    >
      {/* The page itself is dark, so the paper has to be turned white. */}
      <style>{`
        @page { size: A4; margin: 12mm; }
        @media print { html, body { background: #fff !important; } }
      `}</style>

      <header className="flex items-center justify-between border-b-3 border-[#c2410c] bg-[#18181b] px-5 py-3 text-white">
        <Image src="/logo.svg" alt="" width={396} height={108} loading="eager" className="h-auto w-36" />
        <div className="text-right">
          <p className="text-lg font-bold">Job Card</p>
          <p>{number}</p>
        </div>
      </header>

      <Section title="Job">
        <Details
          items={[
            ["Date Created", formatDate(job.dateCreated)],
            ["Service Type", job.serviceType],
            ["Job Priority", job.priority],
            ["Job Status", job.status],
            ["Started", job.startDate ? formatDate(job.startDate) : "Not set"],
            ["Completed", job.completionDate ? formatDate(job.completionDate) : "Not set"],
          ]}
        />
      </Section>

      <Section title="Customer and vehicle">
        <Details
          items={[
            ["Name", job.customerName],
            ["Contact Number", formatPhone(job.contactNumber)],
            ["Address", job.address],
            ["Vehicle", `${job.vehicleMake} ${job.vehicleModel}`],
            ["Plate Number", job.plate],
            ["Color", job.color],
            ["Mileage", job.mileage && `${Number(job.mileage).toLocaleString("en-US")} km`],
            ["Transmission", job.transmission],
          ]}
        />
      </Section>

      <Section title="Complaint and findings">
        <Details
          items={[
            ["Reported problem", [job.problem, job.description].filter(Boolean).join("\n")],
            ["Initial inspection", job.initialInspection],
            ["Technician findings", job.technicianFindings],
            ["Recommendations", job.recommendations],
          ]}
        />
      </Section>

      <Section title="Repair tasks">
        <Table
          columns={["Task", "Technician", "Team Leader", "Status", "Labor cost"]}
          numberColumns={[4]}
          rows={job.tasks.map((task) => ({
            id: task.id,
            cells: [
              task.name,
              task.technician || "—",
              task.teamLeader || "—",
              task.status,
              formatMoney(task.laborCost),
            ],
          }))}
        />
      </Section>

      <Section title="Parts used">
        <Table
          columns={["Part", "Part number", "Quantity", "Unit price", "Subtotal"]}
          numberColumns={[2, 3, 4]}
          rows={job.parts.map((part) => ({
            id: part.id,
            cells: [
              part.name,
              part.partNumber || "—",
              part.quantity,
              formatMoney(part.unitPrice),
              formatMoney(getSubtotal(part)),
            ],
          }))}
        />
        <dl className="mt-3 ml-auto w-64 break-inside-avoid space-y-1">
          <Total label="Total Labor Cost" amount={totals.labor} />
          <Total label="Total Parts Cost" amount={totals.parts} />
          <Total label="Additional Charges" amount={totals.additional} />
          <div className="flex justify-between border-t border-black pt-1.5 text-sm font-bold">
            <dt>Grand Total</dt>
            <dd>{formatMoney(totals.total)}</dd>
          </div>
        </dl>
      </Section>

      <Section title="Final inspection">
        <Details
          items={[
            ["Result", job.inspectionResult],
            ["Findings", job.teamLeaderInspection || "None"],
            ["Customer approval", job.customerApproval],
          ]}
        />
      </Section>

      <div className="mt-14 grid break-inside-avoid grid-cols-3 gap-6 text-center text-zinc-600">
        {["Customer", "Technician", "Team Leader"].map((signer) => (
          <p key={signer} className="border-t border-zinc-500 pt-1">
            {signer}
          </p>
        ))}
      </div>
    </article>
  );
}

function Section({ title, children }) {
  return (
    <section className="mt-4">
      <h2 className="mb-2 break-after-avoid border-b border-zinc-300 pb-1 text-xs font-bold text-[#6f5500]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Details({ items }) {
  return (
    <dl className="grid grid-cols-4 gap-x-4 gap-y-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[10px] text-zinc-600">{label}</dt>
          <dd className="font-medium whitespace-pre-line wrap-break-word">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

// numberColumns are the positions of the columns lined up on the right.
function Table({ columns, numberColumns, rows }) {
  const align = (index) => (numberColumns.includes(index) ? "text-right" : "");

  if (rows.length === 0) return <p className="text-zinc-600">None</p>;
  return (
    <table className="w-full text-left">
      <thead className="text-[10px] text-zinc-600">
        <tr className="border-b border-zinc-300">
          {columns.map((column, index) => (
            <th key={column} className={`px-1 py-1.5 font-medium ${align(index)}`}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, cells }) => (
          <tr key={id} className="break-inside-avoid border-b border-zinc-200">
            {cells.map((cell, index) => (
              <td key={columns[index]} className={`px-1 py-1.5 ${align(index)}`}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Total({ label, amount }) {
  return (
    <div className="flex justify-between">
      <dt className="text-zinc-600">{label}</dt>
      <dd>{formatMoney(amount)}</dd>
    </div>
  );
}
