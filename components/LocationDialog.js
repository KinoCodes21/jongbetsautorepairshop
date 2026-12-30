"use client";

import { useImperativeHandle, useRef, useState } from "react";
import RescueMap from "@/components/RescueMap";
import { getAddress, getLocation } from "@/lib/location";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// The "Share your location?" pop-up. Pass a ref, then open it with
// ref.current.open(). onShare gets { location, place }.
export default function LocationDialog({ ref, onShare, onTypeAddress }) {
  const [isFinding, setIsFinding] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  // Goes up when the pop-up closes, so an answer that comes too late is ignored.
  const attemptRef = useRef(0);

  useImperativeHandle(ref, () => ({ open: () => dialogRef.current.showModal() }));

  async function share() {
    const attempt = attemptRef.current;
    setIsFinding(true);
    setError("");
    try {
      const location = await getLocation();
      const place = await getAddress(location);
      if (attempt !== attemptRef.current) return;
      onShare({ location, place });
      dialogRef.current.close();
    } catch (problem) {
      if (attempt !== attemptRef.current) return;
      setError(problem.message);
      setIsFinding(false);
    }
  }

  function reset() {
    attemptRef.current += 1;
    setIsFinding(false);
    setError("");
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="location-title"
      onClose={reset}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-card-line bg-page-from text-ink backdrop:bg-black/80"
    >
      <div className="p-5">
        <RescueMap className="h-52 rounded-lg" />
        <h2 id="location-title" className="mt-5 text-2xl font-bold">
          Share your location?
        </h2>
        <p className="mt-2 text-ink-soft">
          We use it only to send a crew to you. We stop tracking when the rescue ends.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          OpenStreetMap gets the location to show the map and find the address.
        </p>
        <button
          type="button"
          disabled={isFinding}
          onClick={share}
          className={`mt-5 h-12 w-full cursor-pointer rounded-lg bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500 disabled:cursor-wait disabled:opacity-70 ${focusRing}`}
        >
          {isFinding ? "Finding you…" : "Allow while using the app"}
        </button>
        <button
          type="button"
          onClick={() => {
            dialogRef.current.close();
            onTypeAddress();
          }}
          className={`mt-3 h-12 w-full cursor-pointer rounded-lg border border-ink-muted font-semibold transition-colors hover:bg-control-hover ${focusRing}`}
        >
          Type my address instead
        </button>
        <p role="alert" className="mt-3 text-sm text-ink-soft empty:hidden">
          {error}
        </p>
      </div>
    </dialog>
  );
}
