import { useSyncExternalStore } from "react";

// TEMPORARY: remembers in this browser when the customer last read the chat, for
// the red number on the chat button. Move it to the database with the chats.

const storageKey = "jongbets-chat-read";
const listeners = new Set();
let lastRead = "";

// The time as text, like "2026-12-24T01:30:00.000Z", or "" if never.
export function useLastRead() {
  return useSyncExternalStore(subscribe, readLastRead, () => "");
}

export function markChatRead() {
  lastRead = new Date().toISOString();
  try {
    localStorage.setItem(storageKey, lastRead);
  } catch {
    // Storage is blocked. It is remembered until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readLastRead() {
  try {
    lastRead = localStorage.getItem(storageKey) ?? lastRead;
  } catch {
    // Storage is blocked. Keep what is in memory.
  }
  return lastRead;
}
