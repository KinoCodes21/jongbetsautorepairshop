import { useSyncExternalStore } from "react";

// TEMPORARY: chats are saved in this browser only, so customers can't receive
// or answer them yet. Once the database is ready, change useConversations,
// startConversation, sendMessage and approveEstimate to use it. The pages only
// use those four, so they can stay the same. A conversation looks like this:
//
// {
//   id: "...",
//   customer: "Customer name",
//   messages: [
//     { id: "...", from: "advisor", sentAt: "2026-12-24T01:30:00.000Z", text: "..." },
//     // from is "advisor" or "customer". An estimate has this instead of text,
//     // and its status is "pending" or "approved":
//     { id: "...", from: "advisor", sentAt: "...", estimate: { item: "...", amount: 100, status: "pending" } },
//   ],
// }

// Ready-made messages above the message box. Edit these to change what it shows.
export const quickReplies = ["Your car is ready for pickup.", "Please approve the estimate."];

const storageKey = "jongbets-chats";
const noConversations = [];
const listeners = new Set();
let savedText = null;
let conversations = noConversations;

// Every conversation, updated whenever a message is added.
export function useConversations() {
  return useSyncExternalStore(subscribe, readConversations, () => noConversations);
}

// Returns the id of the customer's conversation, making it if there is none yet.
export function startConversation(customer) {
  const current = readConversations();
  const existing = current.find(
    (conversation) => conversation.customer.toLowerCase() === customer.toLowerCase(),
  );
  if (existing) return existing.id;

  const conversation = { id: createId(), customer, messages: [] };
  saveConversations([conversation, ...current]);
  return conversation.id;
}

// content is { text } or { estimate: { item, amount, status } }. Returns the
// new message's id.
export function sendMessage(conversationId, content) {
  const message = {
    id: createId(),
    from: "advisor",
    sentAt: new Date().toISOString(),
    ...content,
  };
  const current = readConversations();
  const conversation = current.find(({ id }) => id === conversationId);

  // The newest conversation goes to the top of the list.
  saveConversations([
    { ...conversation, messages: [...conversation.messages, message] },
    ...current.filter(({ id }) => id !== conversationId),
  ]);
  return message.id;
}

// Marks an estimate in a chat as approved by the customer.
export function approveEstimate(conversationId, messageId) {
  saveConversations(
    readConversations().map((conversation) =>
      conversation.id !== conversationId
        ? conversation
        : {
            ...conversation,
            messages: conversation.messages.map((message) =>
              message.id === messageId
                ? { ...message, estimate: { ...message.estimate, status: "approved" } }
                : message,
            ),
          },
    ),
  );
}

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab saves a message.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readConversations() {
  try {
    const text = localStorage.getItem(storageKey);
    if (text !== savedText) {
      savedText = text;
      conversations = text ? JSON.parse(text) : noConversations;
    }
  } catch {
    // Storage is blocked or damaged. Keep what is in memory.
  }
  return conversations;
}

function saveConversations(newConversations) {
  conversations = newConversations;
  try {
    const text = JSON.stringify(newConversations);
    localStorage.setItem(storageKey, text);
    savedText = text;
  } catch {
    // Storage is blocked or full. The chat still works until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

// Not crypto.randomUUID, which is missing when a phone opens the dev server by IP address.
function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
