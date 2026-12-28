import Link from "next/link";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// The title, search, + New, notifications and profile row at the top of the
// service advisor pages.
export default function AdvisorTopBar({ title, user, search, onSearch }) {
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-4 sm:gap-x-4">
      <h1 className="mr-auto text-2xl font-bold sm:text-3xl">{title}</h1>

      <label className="relative order-last w-full xl:order-none xl:w-80">
        <span className="sr-only">Search customer or plate number</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
        >
          <path d="M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15 15l6 6" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search customer or plate number"
          className={`h-11 w-full rounded-full border border-card-line bg-control pr-4 pl-11 text-base placeholder:text-ink-muted sm:text-sm ${focusRing}`}
        />
      </label>

      <Link
        href="/service-advisor/job-cards/new"
        className={`flex h-10.5 items-center rounded-full bg-brand px-4 text-sm font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 sm:px-6 ${focusRing}`}
      >
        + New
      </Link>

      {/* TODO: open the notifications. */}
      <button
        type="button"
        aria-label="Notifications"
        className={`flex size-10.5 cursor-pointer items-center justify-center rounded-full bg-control transition-colors hover:bg-control-hover ${focusRing}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-5"
        >
          <path d="M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 21h4" />
        </svg>
      </button>

      <div className="flex items-center gap-3 sm:border-l sm:border-line sm:pl-4">
        <div className="hidden text-right sm:block">
          <p className="text-[13px] font-semibold">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-[11px] text-ink-muted">{user.role}</p>
        </div>
        {/* TODO: show the user's photo. */}
        <span
          aria-hidden="true"
          className="flex size-10.5 items-center justify-center rounded-full bg-zinc-600 text-sm font-semibold text-white"
        >
          {user.firstName[0]}
          {user.lastName[0]}
        </span>
      </div>
    </header>
  );
}
