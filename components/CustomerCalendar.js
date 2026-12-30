"use client";

import { formatDate } from "@/lib/jobCards";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// The month calendar for picking a booking date. Days before today can't be
// picked. bookedDates is a Set of the days that get a dot.
export default function CustomerCalendar({
  month,
  onMonthChange,
  today,
  selectedDate,
  onSelect,
  bookedDates,
}) {
  return (
    <section
      aria-label="Calendar"
      className="rounded-2xl border border-card-line bg-card p-5 in-data-[theme=dark]:bg-linear-to-br in-data-[theme=dark]:from-[#5e5e60] in-data-[theme=dark]:to-[#3a3a3c]"
    >
      <div className="flex items-center justify-between">
        <div>
          <p aria-hidden="true" className="text-[11px] font-medium tracking-wider text-ink-soft">
            CALENDAR
          </p>
          <h2 aria-live="polite" className="text-xl font-semibold text-accent">
            {formatMonth(month)}
          </h2>
        </div>
        <div className="flex gap-1.5">
          <MonthButton
            label="Previous month"
            path="M15 6l-6 6 6 6"
            disabled={month <= today.slice(0, 7)}
            onClick={() => onMonthChange(addMonths(month, -1))}
          />
          <MonthButton
            label="Next month"
            path="M9 6l6 6-6 6"
            onClick={() => onMonthChange(addMonths(month, 1))}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-0.5 text-center text-sm">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <span key={day} aria-hidden="true" className="pb-1 text-xs text-ink-soft">
            {day}
          </span>
        ))}
        {getMonthDates(month).map((date, index) => {
          const isSelected = date === selectedDate;
          const isBooked = bookedDates.has(date);
          let color = "enabled:hover:bg-control-hover disabled:opacity-50";
          if (isSelected) color = "bg-brand font-semibold text-black";
          else if (date === today) color += " font-semibold text-accent";

          return (
            <button
              key={date}
              type="button"
              disabled={date < today}
              aria-label={`${formatDate(date)}${isBooked ? ", you have a booking" : ""}`}
              aria-pressed={isSelected}
              aria-current={date === today ? "date" : undefined}
              onClick={() => onSelect(date)}
              // The first day goes under its weekday, and the rest follow.
              style={index === 0 ? { gridColumnStart: getWeekday(date) } : undefined}
              className={`relative mx-auto h-9 w-full max-w-10 rounded-lg transition-colors enabled:cursor-pointer ${color} ${focusRing}`}
            >
              {Number(date.slice(8))}
              {isBooked && (
                <span
                  className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full ${
                    isSelected ? "bg-black" : "bg-accent"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MonthButton({ label, path, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex size-9 items-center justify-center rounded-lg border border-black/10 bg-white text-black transition-colors enabled:cursor-pointer enabled:hover:bg-zinc-200 disabled:opacity-40 ${focusRing}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4"
      >
        <path d={path} />
      </svg>
    </button>
  );
}

// "2026-12" becomes "December 2026".
function formatMonth(month) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(`${month}-01`));
}

// addMonths("2026-12", 1) is "2027-01".
function addMonths(month, amount) {
  const date = new Date(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
}

function getMonthDates(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const total = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return Array.from({ length: total }, (_, index) => `${month}-${`${index + 1}`.padStart(2, "0")}`);
}

// Monday is 1 and Sunday is 7.
function getWeekday(date) {
  return new Date(date).getUTCDay() || 7;
}
