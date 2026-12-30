"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/Theme";
import { logout } from "@/lib/authActions";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const bottomItem = "flex items-center gap-3 rounded-sm py-2";

const icons = {
  profile:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
  logout: "M9 4H4v16h5M10 12h11M17 8l4 4-4 4",
};

// Items without an href are pages that don't exist yet. Add the href once the
// page is built and the item becomes a working link.
const navItems = [
  { label: "Home", href: "/customer", icon: "M3 11 12 3l9 8v10h-6v-6H9v6H3z" },
  {
    label: "Bookings",
    href: "/customer/bookings",
    icon: "M4 5h16v16H4zM4 10h16M8 2v5M16 2v5",
  },
  { label: "Rescue", href: "/customer/rescue", icon: "M12 3 22 21H2zM12 10v5M12 17v1.5" },
  { label: "Billing", href: "/customer/billing", icon: "M2 5h20v14H2zM2 10h20M6 15h4" },
  {
    label: "My Vehicles",
    href: "/customer/vehicles",
    icon: "M3 12h18v6H3zM5 12l2-7h10l2 7M5 18v3M19 18v3M6 15h2M16 15h2",
  },
  {
    label: "Service History",
    href: "/customer/history",
    icon: "M4 8a9 9 0 1 1-1 5M3 3v5h5M12 7v5l4 2",
  },
];

export default function CustomerSidebar({ user }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Black in light mode, because the yellow logo is hard to read on white.
  return (
    <aside className="flex flex-col text-white in-data-[theme=light]:bg-sidebar lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto">
      <div className="flex shrink-0 items-center justify-between px-4 py-3 lg:h-20 lg:border-b lg:border-white/10 lg:px-3 lg:py-0">
        <Link href="/customer" className={`rounded-sm ${focusRing}`}>
          <Image
            src="/logo.svg"
            alt="Jongbet's Auto Repair Shop"
            width={396}
            height={108}
            priority
            className="h-auto w-40 lg:w-full"
          />
        </Link>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="customer-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          className={`flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium lg:hidden ${focusRing}`}
        >
          <Icon path={menuOpen ? "M5 5l14 14M19 5 5 19" : "M3 6h18M3 12h18M3 18h18"} />
          Menu
        </button>
      </div>

      <div
        id="customer-menu"
        className={`${menuOpen ? "flex" : "hidden"} flex-1 flex-col px-3 pt-3 pb-5 lg:mt-[clamp(0.5rem,5svh,3.5rem)] lg:flex lg:border-r lg:border-white/10`}
      >
        <div className="flex items-center gap-3 px-2">
          {/* TODO: show the customer's photo. */}
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zinc-600 text-sm font-semibold"
          >
            {user.firstName[0]}
            {user.lastName[0]}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[11px] text-zinc-400">{user.role}</p>
          </div>
        </div>

        <nav aria-label="Main" className="mt-4">
          <ul className="space-y-1.5">
            {navItems.map((item) => (
              <li key={item.label}>
                <NavItem {...item} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col items-start pt-6 pl-3 text-sm text-zinc-200">
          <ThemeToggle className={`cursor-pointer hover:text-brand ${bottomItem} ${focusRing}`} />
          <span aria-disabled="true" title="Coming soon" className={bottomItem}>
            <Icon path={icons.profile} />
            My profile
          </span>
          <form action={logout}>
            <button
              type="submit"
              className={`cursor-pointer hover:text-brand ${bottomItem} ${focusRing}`}
            >
              <Icon path={icons.logout} />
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
  // A page inside a section highlights its section.
  const isCurrent = path === href || (href !== "/customer" && path.startsWith(`${href}/`));
  const className = `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium lg:h-[clamp(2.375rem,5.5svh,3rem)] ${
    isCurrent ? "bg-brand font-semibold text-black" : "text-zinc-200"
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
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
