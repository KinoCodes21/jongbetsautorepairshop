import { useSyncExternalStore } from "react";
import { approveEstimate, sendMessage, startConversation } from "@/lib/chat";
import { getTotals, updateJobCard } from "@/lib/jobCards";

// TEMPORARY: approvals and payments are saved in this browser only. Once the
// database is ready, change useBillingRecords, sendEstimate, recordApproval and
// recordPayment to use it. The prices are not saved here, they come from the
// job card. The records are kept by job card id, and each one looks like this:
//
// {
//   sentAt: "2026-12-24T01:30:00.000Z", // when the estimate was last sent
//   sentAmount: 500,
//   chat: { conversationId: "...", messageId: "..." }, // the estimate in the chat
//   approval: { approvedBy: "Full name", approvedAt: "...", amount: 500 }, // or null
//   payments: [{ id: "...", paidAt: "...", amount: 500, method: "Cash" }],
// }

// The choices when recording a payment. Edit these to change what it shows.
export const paymentMethods = ["Cash", "GCash", "Card", "Bank transfer"];

export const approvalStatuses = ["Not sent", "Waiting", "Approved", "Declined"];
export const paymentStatuses = ["Unpaid", "Partly paid", "Paid"];

const storageKey = "jongbets-billing";
const noRecords = {};
const newRecord = { sentAt: "", sentAmount: 0, chat: null, approval: null, payments: [] };
const listeners = new Set();
let savedText = null;
let records = noRecords;

export function useBillingRecords() {
  return useSyncExternalStore(subscribe, readRecords, () => noRecords);
}

// Everything the billing page shows about one job card.
export function getBill(job, record = newRecord) {
  const totals = getTotals(job);
  // A task with "diagnostic" or "diagnosis" in its name is diagnostic labor.
  const diagnosticLabor = job.tasks
    .filter(({ name }) => /diagnos/i.test(name))
    .reduce((sum, { laborCost }) => sum + Number(laborCost), 0);
  const total = roundMoney(totals.total);
  const paid = roundMoney(record.payments.reduce((sum, { amount }) => sum + amount, 0));

  return {
    ...record,
    job,
    diagnosticLabor,
    repairLabor: totals.labor - diagnosticLabor,
    parts: totals.parts,
    additional: totals.additional,
    total,
    paid,
    balance: roundMoney(Math.max(0, total - paid)),
    // The job card's prices changed, so the customer has to see it again.
    isOutdated: Boolean(record.sentAt) && record.sentAmount !== total,
    approvalStatus: getApprovalStatus(job, record, total),
    paymentStatus: paid === 0 ? "Unpaid" : paid < total ? "Partly paid" : "Paid",
  };
}

// Sends the total to the customer's chat.
export function sendEstimate({ job, total }) {
  const conversationId = startConversation(job.customerName);
  const messageId = sendMessage(conversationId, {
    estimate: { item: `Estimate for ${job.plate}`, amount: total, status: "pending" },
  });
  updateRecord(job.id, {
    sentAt: new Date().toISOString(),
    sentAmount: total,
    chat: { conversationId, messageId },
    approval: null,
  });
  updateJobCard(job.id, { customerApproval: "Pending" });
}

// Records that the customer approved the estimate that was sent.
export function recordApproval({ job, sentAmount, chat }, approvedBy) {
  updateRecord(job.id, {
    approval: { approvedBy, approvedAt: new Date().toISOString(), amount: sentAmount },
  });
  approveEstimate(chat.conversationId, chat.messageId);
  updateJobCard(job.id, { customerApproval: "Approved" });
}

export function recordPayment({ job, payments }, { amount, method }) {
  const paidAt = new Date().toISOString();
  updateRecord(job.id, {
    payments: [...payments, { id: `${job.id}-${payments.length + 1}`, paidAt, amount, method }],
  });
}

// "Dec 24, 2026, 9:30 AM", in Philippine time.
export function formatDateTime(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function getApprovalStatus(job, { sentAt, sentAmount, approval }, total) {
  if (!sentAt || sentAmount !== total) return "Not sent";
  // Declining is recorded on the job card form.
  if (job.customerApproval === "Declined") return "Declined";
  return approval ? "Approved" : "Waiting";
}

// Adding prices like 0.1 + 0.2 leaves tiny errors. This removes them.
function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

function updateRecord(jobId, changes) {
  const current = readRecords();
  saveRecords({ ...current, [jobId]: { ...newRecord, ...current[jobId], ...changes } });
}

function subscribe(listener) {
  listeners.add(listener);
  // Fires when another tab saves a record.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRecords() {
  try {
    const text = localStorage.getItem(storageKey);
    if (text !== savedText) {
      savedText = text;
      records = text ? JSON.parse(text) : noRecords;
    }
  } catch {
    // Storage is blocked or damaged. Keep what is in memory.
  }
  return records;
}

function saveRecords(newRecords) {
  records = newRecords;
  try {
    const text = JSON.stringify(newRecords);
    localStorage.setItem(storageKey, text);
    savedText = text;
  } catch {
    // Storage is blocked or full. The page still works until it reloads.
  }
  listeners.forEach((listener) => listener());
}
