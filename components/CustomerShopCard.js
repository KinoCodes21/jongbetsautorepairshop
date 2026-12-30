import Link from "next/link";
import { shop } from "@/lib/customerHome";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// The shop's address, opening hours and map. Fill in the address and hours in
// lib/customerHome.js.
export default function CustomerShopCard() {
  const mapLink =
    shop.address &&
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;

  return (
    <section className="rounded-2xl border border-card-line/60 bg-card p-5">
      <CardHeader title="Jongbet’s shop" linkLabel="Open in Google Maps" href={mapLink}>
        {shop.address || "Address coming soon"}
        {shop.openingHours && <span className="block">{shop.openingHours}</span>}
      </CardHeader>
      {/* A drawing, not a real map. */}
      <svg
        viewBox="0 0 178 54"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="mt-4 h-28 w-full rounded-lg bg-[#ecedef]"
      >
        <g fill="none" stroke="#fff" strokeWidth="6">
          <path d="M-4 38 90 20 182 2M62 56 104 22 122-4M100 21 182 48" />
        </g>
        <path
          d="M-2 13C25 4 45 20 66 25S100 27 125 31 160 30 180 24"
          fill="none"
          stroke="#8a8d96"
          strokeWidth="1.5"
        />
        <circle cx="89" cy="27" r="8.5" fill="#ffc400" />
        <circle cx="89" cy="27" r="3.25" fill="none" stroke="#18181b" strokeWidth="1.5" />
      </svg>
    </section>
  );
}

// The title and arrow at the top of a card. Without an href, the arrow shows but doesn't open anything yet.
export function CardHeader({ title, linkLabel, href, children }) {
  const className = "flex size-11 shrink-0 items-center justify-center rounded-lg bg-control";
  const linkClassName = `transition-colors hover:bg-control-hover ${className} ${focusRing}`;
  const arrow = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M6 18 18 6M8 6h10v10" />
    </svg>
  );

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-ink-muted">{children}</p>
      </div>
      {href?.startsWith("/") ? (
        <Link href={href} aria-label={linkLabel} className={linkClassName}>
          {arrow}
        </Link>
      ) : href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={linkLabel}
          className={linkClassName}
        >
          {arrow}
        </a>
      ) : (
        <span aria-disabled="true" title="Coming soon" className={className}>
          {arrow}
        </span>
      )}
    </div>
  );
}
