// Small pieces shared by the job card pages.

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
export const yellowButton = `flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`;
export const plainButton = `flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-card-line bg-control px-4 text-sm font-semibold transition-colors hover:bg-control-hover disabled:pointer-events-none disabled:opacity-50 ${focusRing}`;
export const card = "rounded-2xl border border-card-line bg-card";
// 16px text on phones, because iPhones zoom in on smaller fields.
export const field = `w-full rounded-lg border border-card-line bg-control px-3 text-base text-ink placeholder:text-ink-muted disabled:opacity-60 sm:text-sm ${focusRing}`;

const icons = {
  back: "M15 5l-7 7 7 7",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chevron: "M6 9l6 6 6-6",
  circleCheck: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12.5l3 3 5-6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  download: "M12 4v11M7 10l5 5 5-5M4 20h16",
  edit: "M4 20l1-5L16 4l4 4L9 19z",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  file: "M5 2h9l5 5v15H5zM14 2v5h5M9 12h6M9 17h6",
  package: "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10",
  plus: "M12 5v14M5 12h14",
  print: "M7 9V3h10v6M7 18H3V9h18v9h-4M7 14h10v7H7z",
  search: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15 15l6 6",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15",
  wrench: "M14 7a5 5 0 0 1 6.5-4L17 6.5l.5 1.5L19 8.5 21.5 5A5 5 0 0 1 15 11L6 20.5 3.5 18 13 9z",
};

export function Icon({ name, className = "size-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={icons[name]} />
    </svg>
  );
}

const statusColors = {
  Pending: "bg-[#3f3f46] text-zinc-100",
  "In Progress": "bg-[#1e3a63] text-blue-100",
  "Waiting for Parts": "bg-[#574200] text-yellow-100",
  "For Inspection": "bg-[#41305f] text-purple-100",
  Completed: "bg-[#1c4a2a] text-green-100",
  Cancelled: "bg-[#5a2633] text-rose-100",
};

export function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs leading-5 whitespace-nowrap ${
        statusColors[status] ?? statusColors.Pending
      }`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

const priorityStyles = {
  Low: { bars: 1, color: "text-ink-muted" },
  Normal: { bars: 2, color: "" },
  High: { bars: 3, color: "text-orange-400 in-data-[theme=light]:text-orange-800" },
  Urgent: { bars: 4, color: "text-red-400 in-data-[theme=light]:text-red-700" },
};

export function Priority({ priority }) {
  const { bars, color } = priorityStyles[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 align-middle font-medium ${color}`}>
      <svg viewBox="0 0 16 12" fill="currentColor" aria-hidden="true" className="h-3 w-4 shrink-0">
        {[1, 2, 3, 4].map((bar) => (
          <rect
            key={bar}
            x={(bar - 1) * 4}
            y={12 - bar * 3}
            width="3"
            height={bar * 3}
            opacity={bar <= bars ? 1 : 0.3}
          />
        ))}
      </svg>
      {priority}
    </span>
  );
}

// Extra props go to the <select>.
export function Select({ options, emptyOption, className = "", ...props }) {
  return (
    <span className="relative block">
      <select
        className={`h-11 cursor-pointer appearance-none truncate pr-8 disabled:cursor-default ${field} ${className}`}
        {...props}
      >
        {emptyOption && (
          <option value="" className="bg-page-from">
            {emptyOption}
          </option>
        )}
        {options.map((option) => (
          <option key={option} value={option} className="bg-page-from">
            {option}
          </option>
        ))}
      </select>
      <Icon
        name="chevron"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2"
      />
    </span>
  );
}
