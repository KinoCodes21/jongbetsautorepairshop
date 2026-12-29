"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { recordApproval } from "@/lib/billing";
import { approveEstimate, sendMessage, startConversation, useConversations } from "@/lib/chat";
import { markChatRead, useLastRead } from "@/lib/chatRead";
import { isSameName } from "@/lib/customerHome";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const yellowButton =
  "cursor-pointer bg-brand font-semibold text-black transition-colors hover:bg-yellow-300 active:bg-yellow-500";

// Ready-made questions above the message box. Edit these to change what it shows.
const quickQuestions = ["When can I pick it up?", "How much is my bill?"];
const noMessages = [];

// The yellow chat button at the bottom right, and the customer's chat with the
// service advisor. A page can also open it: pass a ref, then call
// ref.current.openChat(button). The button gets the keyboard focus back when
// the chat closes. bills are the customer's, for approving their estimates.
export default function CustomerChat({ ref, user, advisor, bills }) {
  const [isOpen, setIsOpen] = useState(false);
  const openerRef = useRef(null);
  const lastRead = useLastRead();
  const customer = `${user.firstName} ${user.lastName}`;
  const conversation = useConversations().find((chat) => isSameName(chat.customer, customer));
  const messages = conversation?.messages ?? noMessages;
  const unreadCount = messages.filter(
    ({ from, sentAt }) => from === "advisor" && sentAt > lastRead,
  ).length;

  useImperativeHandle(ref, () => ({ openChat: open }));

  // Messages that arrive while the chat is open are read right away.
  useEffect(() => {
    if (isOpen) markChatRead();
  }, [isOpen, messages.length]);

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
        aria-expanded={isOpen}
        tabIndex={isOpen ? -1 : undefined}
        onClick={(event) => open(event.currentTarget)}
        className={`fixed right-5 bottom-5 z-40 flex h-14 items-center gap-3.5 rounded-full px-5 text-left shadow-lg shadow-black/50 sm:right-7 ${yellowButton} ${focusRing}`}
      >
        <Icon path="M4 4h16v13H8l-4 4z" />
        <span className="leading-tight">
          <span className="block text-sm">Chat with {advisor.firstName}</span>
          <span className="block text-xs font-normal">{advisor.role}</span>
        </span>
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 right-1 flex size-6 items-center justify-center rounded-full bg-red-700 text-xs text-white">
            {unreadCount}
            <span className="sr-only"> unread</span>
          </span>
        )}
      </button>

      {isOpen && (
        <section
          role="dialog"
          aria-label={`Chat with ${advisor.firstName}`}
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="fixed inset-0 z-50 h-dvh overflow-hidden bg-page-from text-ink sm:inset-auto sm:right-7 sm:bottom-5 sm:h-[min(36rem,calc(100dvh-2.5rem))] sm:w-90 sm:rounded-2xl sm:border sm:border-card-line sm:shadow-2xl sm:shadow-black/50"
        >
          <ChatWindow
            customer={customer}
            advisor={advisor}
            conversation={conversation}
            messages={messages}
            bills={bills}
            onClose={close}
          />
        </section>
      )}
    </>
  );
}

function ChatWindow({ customer, advisor, conversation, messages, bills, onClose }) {
  const [text, setText] = useState("");
  const messagesRef = useRef(null);
  const inputRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages.length]);

  function send(event) {
    event.preventDefault();
    inputRef.current.focus();
    if (!text.trim()) return;
    sendMessage(startConversation(customer), { from: "customer", text: text.trim() });
    setText("");
  }

  function approve(message) {
    const bill = findBill(bills, message);
    // This also marks the estimate approved on the advisor's billing page.
    if (bill) recordApproval(bill, customer);
    else approveEstimate(conversation.id, message.id);
    inputRef.current.focus();
  }

  return (
    <div className="flex h-full flex-col bg-control">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-black"
        >
          {advisor.firstName[0]}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="truncate font-semibold">{advisor.firstName}</h2>
          <p className="text-xs text-ink-muted">{advisor.role}</p>
        </div>
        <button
          type="button"
          aria-label="Close chat"
          onClick={onClose}
          className={`flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-control-hover ${focusRing}`}
        >
          <Icon path="M6 6l12 12M18 6 6 18" />
        </button>
      </header>

      {/* TODO: remove this note once the chat is connected to the database. */}
      <p className="border-b border-line px-4 py-2 text-center text-xs text-ink-muted">
        Test mode: messages only show in this browser.
      </p>

      <ul
        ref={messagesRef}
        role="log"
        aria-label={`Messages with ${advisor.firstName}`}
        tabIndex={0}
        className="flex flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        {messages.length === 0 && (
          <li className="m-auto text-sm text-ink-muted">Ask us anything about your car.</li>
        )}
        {messages.map((message) => (
          <Message
            key={message.id}
            message={message}
            advisor={advisor}
            estimateStatus={message.estimate && getEstimateStatus(message, messages, bills)}
            onApprove={() => approve(message)}
          />
        ))}
      </ul>

      <div className="flex flex-wrap gap-1.5 px-3 pb-3">
        {quickQuestions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => {
              setText(question);
              inputRef.current.focus();
            }}
            className={`cursor-pointer rounded-full border border-card-line px-3 py-2 text-xs font-medium transition-colors hover:bg-control-hover ${focusRing}`}
          >
            {question}
          </button>
        ))}
      </div>

      <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
        {/* 16px text on phones, because iPhones zoom in on smaller fields. */}
        <input
          ref={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={`Message ${advisor.firstName}`}
          placeholder={`Message ${advisor.firstName}`}
          autoFocus
          autoComplete="off"
          className={`h-11 min-w-0 flex-1 rounded-full border border-card-line bg-control px-4 text-base placeholder:text-ink-muted sm:text-sm ${focusRing}`}
        />
        <button
          type="submit"
          aria-label="Send"
          className={`flex size-11 shrink-0 items-center justify-center rounded-full ${yellowButton} ${focusRing}`}
        >
          <Icon path="M12 20V5M5 12l7-7 7 7" />
        </button>
      </form>
    </div>
  );
}

function Message({ message, advisor, estimateStatus, onApprove }) {
  const isMine = message.from === "customer";
  const sender = <span className="sr-only">{isMine ? "You" : advisor.firstName}: </span>;

  if (message.estimate) {
    const { item, amount } = message.estimate;
    return (
      <li className="w-4/5 shrink-0 self-start rounded-2xl border border-card-line p-3 text-sm">
        {sender}
        <p className="flex justify-between gap-3 font-semibold">
          <span className="min-w-0 wrap-break-word">{item}</span>
          <span>{formatPesos(amount)}</span>
        </p>
        {estimateStatus === "pending" ? (
          <button
            type="button"
            onClick={onApprove}
            className={`mt-2.5 h-10 w-full rounded-lg text-[13px] ${yellowButton} ${focusRing}`}
          >
            Approve estimate
          </button>
        ) : (
          <p
            className={`mt-2.5 rounded-lg px-2 py-2.5 text-center text-xs font-semibold ${
              estimateStatus === "Approved" ? "bg-ready text-ready-ink" : "bg-ink/8 text-ink-soft"
            }`}
          >
            {estimateStatus}
          </p>
        )}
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
      className="size-5 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}

function findBill(bills, message) {
  return bills.find(({ chat }) => chat?.messageId === message.id);
}

// "pending" can still be approved. Anything else is the text to show instead.
function getEstimateStatus(message, messages, bills) {
  const { item, status } = message.estimate;
  if (status === "approved") return "Approved";

  const bill = findBill(bills, message);
  if (bill?.isOutdated) return "The price is being updated";
  if (bill?.approvalStatus === "Declined") return "Declined";

  const newerMessages = messages.slice(messages.indexOf(message) + 1);
  const isReplaced =
    !bill && newerMessages.some(({ estimate }) => estimate && estimate.item === item);
  return isReplaced ? "Replaced by a newer estimate" : "pending";
}

function formatPesos(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
}
