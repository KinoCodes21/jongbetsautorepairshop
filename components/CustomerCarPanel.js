import CustomerCar, { getLabelPosition } from "@/components/CustomerCar";

const progressColors = {
  done: { line: "border-brand", text: "text-brand" },
  fixing: { line: "border-[#ff6b6b]", text: "text-[#ff6b6b]" },
  waiting: { line: "border-white", text: "text-zinc-200" },
};

// The drawing of the car with its repairs, on the home and billing pages.
// Dark in light mode too, so the lines of the car stay easy to see.
export default function CustomerCarPanel({ repairs, bodyType }) {
  const onCar = repairs.filter(({ part }) => part);
  const parts = Object.fromEntries(onCar.map(({ part, progress }) => [part, progress]));

  return (
    <section
      aria-label="Your car’s repairs"
      className="@container rounded-2xl border border-brand/70 bg-linear-to-br from-[#0b0b0c] to-[#1f1f20] text-white"
    >
      <div className="relative">
        <CustomerCar parts={parts} bodyType={bodyType} className="w-full" />
        {/* The labels need room, so small screens show them as a list below. */}
        {onCar.map((repair) => (
          <RepairLabel
            key={repair.id}
            repair={repair}
            className="absolute hidden max-w-42 @2xl:block"
            style={getLabelPosition(repair.part, bodyType)}
          />
        ))}
      </div>
      {repairs.length > 0 && (
        <ul
          className={`flex flex-wrap gap-2.5 px-4 pb-4 ${
            onCar.length === repairs.length ? "@2xl:hidden" : ""
          }`}
        >
          {repairs.map((repair) => (
            <li key={repair.id} className={repair.part ? "@2xl:hidden" : ""}>
              <RepairLabel repair={repair} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RepairLabel({ repair, className = "", style }) {
  const { line, text } = progressColors[repair.progress];
  return (
    <div
      style={style}
      className={`border-l-3 bg-[#1c1c1f] py-1.5 pr-3 pl-3 text-xs leading-snug ${line} ${className}`}
    >
      <p className="line-clamp-2 font-semibold wrap-break-word">{repair.name}</p>
      <p className={text}>{repair.label}</p>
    </div>
  );
}
