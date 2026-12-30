import Image from "next/image";
import { formatDateTime } from "@/lib/billing";
import { formatJobNumber, formatMoney } from "@/lib/jobCards";

// The paper receipt. It is invisible on screen and is the only thing that shows
// when the billing page is printed or saved as a PDF.
export default function ReceiptPrint({ bill }) {
  const { job, payments } = bill;

  return (
    <article
      aria-hidden="true"
      className="hidden bg-white font-sans text-xs leading-snug text-black [print-color-adjust:exact] print:block"
    >
      {/* The page itself is dark, so the paper has to be turned white. */}
      <style>{`
        @page { size: A5; margin: 10mm; }
        @media print { html, body { background: #fff !important; } }
      `}</style>

      <header className="flex items-center justify-between border-b-3 border-brand bg-[#18181b] px-4 py-3 text-white">
        <Image src="/logo.svg" alt="" width={396} height={108} loading="eager" className="h-auto w-32" />
        <div className="text-right">
          <p className="text-base font-bold">Payment Receipt</p>
          <p>{formatJobNumber(job.id)}</p>
        </div>
      </header>

      <Section title="Customer">
        <Row label="Name">{job.customerName}</Row>
        <Row label="Vehicle">
          {job.vehicleMake} {job.vehicleModel}
        </Row>
        <Row label="Plate">{job.plate}</Row>
      </Section>

      <Section title="Charges">
        <Row label="Diagnostic labor">{formatMoney(bill.diagnosticLabor)}</Row>
        <Row label="Repair labor">{formatMoney(bill.repairLabor)}</Row>
        <Row label="Parts">{formatMoney(bill.parts)}</Row>
        {bill.additional > 0 && (
          <Row label="Additional charges">{formatMoney(bill.additional)}</Row>
        )}
        <Row label="Total" isBold>
          {formatMoney(bill.total)}
        </Row>
      </Section>

      <Section title="Payments">
        {payments.map(({ id, paidAt, amount, method }) => (
          <Row key={id} label={`${formatDateTime(paidAt)} · ${method}`}>
            {formatMoney(amount)}
          </Row>
        ))}
        <Row label="Total paid" isBold>
          {formatMoney(bill.paid)}
        </Row>
        <Row label="Balance">{formatMoney(bill.balance)}</Row>
      </Section>

      <p className="mt-6 text-center text-zinc-600">Thank you for trusting Jongbet’s Auto Repair Shop.</p>
    </article>
  );
}

function Section({ title, children }) {
  return (
    <section className="mt-4">
      <h2 className="mb-1 border-b border-zinc-300 pb-1 font-bold text-[#6f5500]">{title}</h2>
      <dl>{children}</dl>
    </section>
  );
}

function Row({ label, isBold, children }) {
  return (
    <div
      className={`flex break-inside-avoid justify-between gap-4 py-1 ${
        isBold ? "border-t border-black font-bold" : ""
      }`}
    >
      <dt className={isBold ? "" : "text-zinc-600"}>{label}</dt>
      <dd className="min-w-0 text-right wrap-break-word">{children}</dd>
    </div>
  );
}
