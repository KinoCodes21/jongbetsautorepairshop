"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { quickReplies, sendMessage, startConversation, useConversations } from "@/lib/chat";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton =
  "cursor-pointer bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500";
const iconButton = `flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-control-hover ${focusRing}`;
const chip = `cursor-pointer rounded-full border border-card-line px-3 py-2 text-xs font-medium transition-colors hover:bg-control-hover ${focusRing}`;
// 16px text on phones, because iPhones zoom in on smaller fields.
const field = `border border-card-line bg-control text-base text-ink placeholder:text-ink-muted sm:text-sm ${focusRing}`;

const icons = {
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6 6 18",
  compose: "M12 4H4v16h16v-8M10 14l1-4 8-8 3 3-8 8z",
  search: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15 15l6 6",
  send: "M12 20V5M5 12l7-7 7 7",
};

// The round chat button at the bottom right, and the chat window it opens.
// A page can also open it on one customer's chat: pass a ref, then call
// ref.current.openChat(customerName, button). The button gets the keyboard
// focus back when the chat closes.
export default function AdvisorChat({ ref }) {
  const [isOpen, setIsOpen] = useState(false);
  // "list", "new", or the id of the open conversation.
  const [view, setView] = useState("list");
  const conversations = useConversations();
  const openerRef = useRef(null);

  const conversation = conversations.find(({ id }) => id === view);

  useImperativeHandle(ref, () => ({
    openChat(customer, button) {
      setView(startConversation(customer));
      open(button);
    },
  }));

  function open(button) {
    openerRef.current = button;
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    openerRef.current.focus();
  }

  return (
    <>
      {/* The open window covers this button, so Tab skips it then. */}
      <button
        type="button"
        aria-label="Open chat"
        aria-expanded={isOpen}
        tabIndex={isOpen ? -1 : undefined}
        onClick={(event) => open(event.currentTarget)}
        className={`fixed right-5 bottom-5 z-40 flex size-14 items-center justify-center rounded-full shadow-lg shadow-black/50 sm:right-7 ${yellowButton} ${focusRing}`}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-6">
          <path d="M3 4h18v14H8l-5 4z" />
        </svg>
      </button>

      {isOpen && (
        <section
          role="dialog"
          aria-label="Chat"
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="fixed inset-0 z-50 h-dvh overflow-hidden bg-page-from text-ink sm:inset-auto sm:right-7 sm:bottom-5 sm:h-[min(36rem,calc(100dvh-2.5rem))] sm:w-90 sm:rounded-2xl sm:border sm:border-card-line sm:shadow-2xl sm:shadow-black/50"
        >
          <div className="flex h-full flex-col bg-control">
            {conversation ? (
              <Conversation
                key={conversation.id}
                conversation={conversation}
                onBack={() => setView("list")}
                onClose={close}
              />
            ) : view === "new" ? (
              <NewConversation onStart={setView} onBack={() => setView("list")} onClose={close} />
            ) : (
              <ConversationList conversations={conversations} onOpen={setView} onClose={close} />
            )}
          </div>
        </section>
      )}
    </>
  );
}

function ConversationList({ conversations, onOpen, onClose }) {
  const [search, setSearch] = useState("");
  const matches = conversations.filter(({ customer }) =>
    customer.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <header className="flex items-center gap-1 px-4 pt-4">
        <h2 className="mr-auto text-2xl font-bold">Chats</h2>
        <IconButton label="New message" icon="compose" onClick={() => onOpen("new")} />
        <IconButton label="Close chat" icon="close" onClick={onClose} autoFocus />
      </header>

      <label className="relative mx-4 mt-3">
        <span className="sr-only">Search chats</span>
        <Icon
          name="search"
          className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search chats"
          className={`h-11 w-full rounded-full pr-4 pl-11 ${field}`}
        />
      </label>

      {matches.length > 0 ? (
        <ul className="mt-2 flex-1 overflow-y-auto overscroll-contain px-2 pt-1 pb-3">
          {matches.map((conversation) => (
            <li key={conversation.id}>
              <ConversationRow
                conversation={conversation}
                onClick={() => onOpen(conversation.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center text-sm text-ink-muted">
          {conversations.length > 0 ? (
            <p role="status">No chats match your search</p>
          ) : (
            <>
              <p>No chats yet</p>
              <button
                type="button"
                onClick={() => onOpen("new")}
                className={`h-11 rounded-full px-6 ${yellowButton} ${focusRing}`}
              >
                New message
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}

function ConversationRow({ conversation, onClick }) {
  const lastMessage = conversation.messages.at(-1);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-control-hover ${focusRing}`}
    >
      <Avatar name={conversation.customer} className="size-12 text-lg" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="flex-1 truncate font-medium">{conversation.customer}</span>
          {lastMessage && (
            <time dateTime={lastMessage.sentAt} className="text-xs text-ink-muted">
              {formatTime(lastMessage.sentAt)}
            </time>
          )}
        </span>
        <span className="mt-0.5 block truncate text-sm text-ink-muted">
          {lastMessage ? getPreview(lastMessage) : "No messages yet"}
        </span>
      </span>
    </button>
  );
}

function NewConversation({ onStart, onBack, onClose }) {
  const [customer, setCustomer] = useState("");

  function start(event) {
    event.preventDefault();
    if (customer.trim()) onStart(startConversation(customer.trim()));
  }

  return (
    <>
      <header className="flex items-center gap-2 border-b border-line px-3 py-3">
        <IconButton label="Back to chats" icon="back" onClick={onBack} />
        <h2 className="mr-auto font-semibold">New message</h2>
        <IconButton label="Close chat" icon="close" onClick={onClose} />
      </header>
      <form onSubmit={start} className="p-4">
        <label className="block text-sm text-ink-soft">
          Customer name
          <input
            value={customer}
            onChange={(event) => setCustomer(event.target.value)}
            required
            autoFocus
            maxLength={80}
            autoComplete="off"
            className={`mt-1.5 h-11 w-full rounded-lg px-3 ${field}`}
          />
        </label>
        <button
          type="submit"
          className={`mt-4 h-11 w-full rounded-lg text-sm ${yellowButton} ${focusRing}`}
        >
          Start chat
        </button>
      </form>
    </>
  );
}

function Conversation({ conversation, onBack, onClose }) {
  const { id, customer, messages } = conversation;
  const [text, setText] = useState("");
  const [isAddingEstimate, setIsAddingEstimate] = useState(false);
  const messagesRef = useRef(null);
  const inputRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages.length, isAddingEstimate]);

  function send(event) {
    event.preventDefault();
    inputRef.current.focus();
    if (!text.trim()) return;
    sendMessage(id, { text: text.trim() });
    setText("");
  }

  function sendEstimate(item, amount) {
    sendMessage(id, { estimate: { item, amount, status: "pending" } });
    closeEstimate();
  }

  function closeEstimate() {
    setIsAddingEstimate(false);
    inputRef.current.focus();
  }

  return (
    <>
      <header className="flex items-center gap-2 border-b border-line px-3 py-3">
        <IconButton label="Back to chats" icon="back" onClick={onBack} />
        <Avatar name={customer} className="size-9" />
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="truncate text-sm font-semibold">{customer}</h2>
          <p className="text-xs text-ink-muted">Customer</p>
        </div>
        <IconButton label="Close chat" icon="close" onClick={onClose} />
      </header>

      {/* TODO: remove this note once the chat is connected to the database. */}
      <p className="border-b border-line px-4 py-2 text-center text-xs text-ink-muted">
        Test mode: customers can’t receive these messages yet.
      </p>

      <ul
        ref={messagesRef}
        role="log"
        aria-label={`Messages with ${customer}`}
        tabIndex={0}
        className="flex flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        {messages.map((message) => (
          <Message key={message.id} message={message} customer={customer} />
        ))}
      </ul>

      {isAddingEstimate ? (
        <EstimateForm onSend={sendEstimate} onCancel={closeEstimate} />
      ) : (
        <div className="flex flex-wrap gap-1.5 px-3 pb-3">
          <button type="button" onClick={() => setIsAddingEstimate(true)} className={chip}>
            Send estimate
          </button>
          {quickReplies.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => {
                setText(reply);
                inputRef.current.focus();
              }}
              className={chip}
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
        <input
          ref={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={`Message ${customer}`}
          placeholder={`Message ${customer}`}
          autoFocus
          autoComplete="off"
          className={`h-11 min-w-0 flex-1 rounded-full px-4 text-ellipsis ${field}`}
        />
        <button
          type="submit"
          aria-label="Send"
          className={`flex size-11 shrink-0 items-center justify-center rounded-full ${yellowButton} ${focusRing}`}
        >
          <Icon name="send" />
        </button>
      </form>
    </>
  );
}

function Message({ message, customer }) {
  const isMine = message.from === "advisor";
  const sender = <span className="sr-only">{isMine ? "You" : customer}: </span>;

  if (message.estimate) {
    const { item, amount, status } = message.estimate;
    const isApproved = status === "approved";
    return (
      <li
        className={`w-4/5 shrink-0 rounded-2xl border border-card-line p-3 text-sm ${isMine ? "self-end" : ""}`}
      >
        {sender}
        <p className="flex justify-between gap-3 font-semibold">
          <span className="min-w-0 wrap-break-word">{item}</span>
          <span>{formatPesos(amount)}</span>
        </p>
        <p
          className={`mt-2.5 rounded-lg py-2 text-center text-xs font-semibold ${
            isApproved ? "bg-ready text-ready-ink" : "bg-ink/8 text-ink-soft"
          }`}
        >
          {isApproved ? "Approved" : "Waiting for approval"}
        </p>
      </li>
    );
  }

  return (
    <li
      className={`max-w-4/5 shrink-0 rounded-2xl px-3 py-2 text-sm wrap-break-word ${
        isMine ? "self-end bg-brand text-black" : "self-start bg-ink/8"
      }`}
    >
      {sender}
      {message.text}
    </li>
  );
}

function EstimateForm({ onSend, onCancel }) {
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");

  function submit(event) {
    event.preventDefault();
    if (item.trim()) onSend(item.trim(), Number(amount));
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Send estimate"
      className="mx-3 mb-3 rounded-2xl border border-card-line p-3"
    >
      <div className="flex gap-2 text-xs text-ink-soft">
        <label className="min-w-0 flex-1">
          Repair or part
          <input
            value={item}
            onChange={(event) => setItem(event.target.value)}
            required
            autoFocus
            maxLength={80}
            autoComplete="off"
            className={`mt-1 h-10 w-full rounded-lg px-3 ${field}`}
          />
        </label>
        <label className="w-28">
          Price (₱)
          <input
            type="number"
            inputMode="decimal"
            min="1"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            className={`mt-1 h-10 w-full rounded-lg px-3 ${field}`}
          />
        </label>
      </div>
      <div className="mt-3 flex gap-2 text-sm">
        <button
          type="submit"
          className={`h-10 flex-1 rounded-lg ${yellowButton} ${focusRing}`}
        >
          Send estimate
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={`h-10 cursor-pointer rounded-lg px-4 transition-colors hover:bg-control-hover ${focusRing}`}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Avatar({ name, className }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-black ${className}`}
    >
      {name[0].toUpperCase()}
    </span>
  );
}

function IconButton({ label, icon, ...props }) {
  return (
    <button type="button" aria-label={label} className={iconButton} {...props}>
      <Icon name={icon} />
    </button>
  );
}

function Icon({ name, className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={icons[name]} />
    </svg>
  );
}

// The last message, as shown in the list of chats.
function getPreview({ from, text, estimate }) {
  const content = estimate ? `Estimate: ${estimate.item}, ${formatPesos(estimate.amount)}` : text;
  return from === "advisor" ? `You: ${content}` : content;
}

function formatPesos(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
}

// "1:37 AM" for today, "Sat" for the past week, "Dec 3" for anything older.
// In Philippine time, like the rest of the pages.
function formatTime(sentAt) {
  const date = new Date(sentAt);
  const now = new Date();
  const format = (value, options) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", ...options }).format(value);
  const day = (value) => format(value, { dateStyle: "short" });

  if (day(date) === day(now)) return format(date, { hour: "numeric", minute: "2-digit" });
  const sixDays = 6 * 24 * 60 * 60 * 1000;
  if (now - date < sixDays) return format(date, { weekday: "short" });
  return format(date, { month: "short", day: "numeric" });
}
