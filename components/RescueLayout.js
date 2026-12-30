"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import CustomerChat from "@/components/CustomerChat";
import CustomerTopBar from "@/components/CustomerTopBar";
import { getNotifications } from "@/lib/customerBills";

// The top bar, title and chat button around both rescue pages.
export default function RescueLayout({ user, advisor, bills, children }) {
  const router = useRouter();
  const chatRef = useRef(null);

  return (
    <div className="min-w-0 text-ink">
      <CustomerTopBar
        user={user}
        jobs={bills.map(({ job }) => job)}
        onSelectJob={(id) => router.push(`/customer?job=${id}`)}
        notifications={getNotifications(bills).map((notification) => ({
          ...notification,
          onOpen: (button) => chatRef.current.openChat(button),
        }))}
      />
      <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-28 sm:px-7">
        <h1 className="text-2xl font-bold sm:text-3xl">Stuck on the road? We’ll send a crew</h1>
        <p className="mt-1 text-ink-muted">Share where you are and what happened.</p>
        {/* TODO: remove this note once requests are saved in the database. */}
        <p className="mt-3 text-sm font-medium text-accent">
          Test mode: the shop does not get rescue requests yet. If you are really stuck, call the
          shop.
        </p>
        {children}
      </main>
      <CustomerChat ref={chatRef} user={user} advisor={advisor} bills={bills} />
    </div>
  );
}
