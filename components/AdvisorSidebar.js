"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/Theme";
import { logout } from "@/lib/authActions";
import { getNewRescues, useRescues } from "@/lib/rescues";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

// Items without an href are pages that don't exist yet. Add the href once the
// page is built and the item becomes a working link.
const navItems = [
  { label: "Dashboard", href: "/service-advisor", icon: "M3 11 12 3l9 8v10H3z" },
  {
    label: "Appointments",
    href: "/service-advisor/appointments",
    icon: "M4 5h16v16H4zM4 10h16M8 2v5M16 2v5",
  },
  {
    label: "Walk In Booking",
    href: "/service-advisor/walk-in",
    icon: "M4 4h16v17H4zM9 4h6v4H9z",
  },
  {
    label: "Customers",
    href: "/service-advisor/customers",
    icon: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM4 21c0-4 3-6 8-6s8 2 8 6",
  },
  {
    label: "Job Cards",
    href: "/service-advisor/job-cards",
    icon: "M5 2h9l5 5v15H5zM14 2v5h5M9 12h6M9 17h6",
  },
  {
    label: "Estimates & Billing",
    href: "/service-advisor/billing",
    icon: "M5 2h14v20l-3.5-2-3.5 2-3.5-2L5 22zM9 7h6M9 11h6M9 15h6",
  },
  {
    label: "Rescue Requests",
    href: "/service-advisor/rescue",
    icon: "M12 3 22 21H2zM12 10v5M12 17v1.5",
  },
];

export default function AdvisorSidebar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const newRescues = getNewRescues(useRescues());
  // The customer who has waited the longest.
  const rescueRequest = newRescues[0];

  return (
    <aside className="flex flex-col print:hidden bg-sidebar px-4 py-3 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:pt-4 lg:pb-5">
      <div className="flex shrink-0 items-center justify-between lg:-mx-2.5">
        <Image
          src="/logo.svg"
          alt="Jongbet's Auto Repair Shop"
          width={396}
          height={108}
          priority
          className="h-auto w-40 lg:w-full"
        />
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="advisor-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          className={`flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium lg:hidden ${focusRing}`}
        >
          <Icon path={menuOpen ? "M5 5l14 14M19 5 5 19" : "M3 6h18M3 12h18M3 18h18"} />
          Menu
        </button>
      </div>

      <div
        id="advisor-menu"
        className={`${menuOpen ? "flex" : "hidden"} flex-1 flex-col pt-3 lg:flex`}
      >
        <nav aria-label="Main">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.label}>
                <NavItem {...item} />
              </li>
            ))}
          </ul>
        </nav>

        <section
          className={`mt-6 rounded-xl border px-4 py-3.5 text-center lg:mt-[clamp(0.75rem,4svh,2.5rem)] ${
            rescueRequest ? "border-red-900/80 bg-[#2a1717]" : "border-white/10 bg-white/5"
          }`}
        >
          {rescueRequest ? (
            <>
              <h2 className="text-sm font-semibold">
                {newRescues.length} rescue request{newRescues.length === 1 ? "" : "s"}
              </h2>
              <p className="mt-1 text-xs wrap-break-word text-red-200/80">
                {rescueRequest.customer} · {rescueRequest.problem}
              </p>
              <Link
                href={`/service-advisor/rescue?id=${rescueRequest.id}`}
                onClick={() => setMenuOpen(false)}
                className={`mt-2 flex h-10 w-full items-center justify-center rounded-full bg-brand text-sm font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 ${focusRing}`}
              >
                View request
              </Link>
            </>
          ) : (
            <h2 className="text-sm text-zinc-400">No new rescue requests</h2>
          )}
        </section>

        <div className="mt-auto flex flex-col items-start pt-4 pl-3 text-sm text-zinc-300">
          <ThemeToggle
            className={`flex cursor-pointer items-center gap-2 rounded-sm py-1.5 hover:text-brand ${focusRing}`}
          />
          <span aria-disabled="true" className="py-1.5">Settings</span>
          <span aria-disabled="true" className="py-1.5">Help Center</span>
          <form action={logout}>
            <button
              type="submit"
              className={`cursor-pointer rounded-sm py-1.5 hover:text-brand ${focusRing}`}
            >
              Log out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

function NavItem({ label, href, icon }) {
  const path = usePathname();
  // A page inside a section, like one job card, highlights its section.
  const isCurrent =
    path === href || (href !== "/service-advisor" && path.startsWith(`${href}/`));
  const className = `flex h-11 items-center gap-3 rounded-xl px-3 text-sm lg:h-[clamp(2.125rem,5svh,2.75rem)] ${
    isCurrent ? "bg-brand font-semibold text-black" : "text-zinc-300"
  }`;
  const content = (
    <>
      <Icon path={icon} />
      {label}
    </>
  );

  if (!href) {
    return (
      <span aria-disabled="true" title="Coming soon" className={className}>
        {content}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={`${className} ${isCurrent ? "" : "hover:bg-white/10"} ${focusRing}`}
    >
      {content}
    </Link>
  );
}

function Icon({ path }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
