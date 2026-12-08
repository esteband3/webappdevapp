import "server-only";
import { getCaretakerId } from "./caretakers";
import { query } from "../lib/db";
import { authorize } from "../lib/paymentProcessor";
import { requireRole } from "../lib/session";

// One row per bill. The balance is the running balance after that bill, so
// underpayments and overpayments carry over to the child's next bill.
const SELECT_PAYMENTS = `
  SELECT p.id, DATE_FORMAT(p.due_on, '%Y-%m-%d') AS due_on, p.amount_due,
         DATE_FORMAT(p.paid_on, '%Y-%m-%d') AS paid_on, p.amount_paid, b.balance,
         ch.first_name AS child_first_name, ch.last_name AS child_last_name,
         c.first_name AS primary_first_name, c.last_name AS primary_last_name
    FROM payments p
    JOIN payment_balances b ON b.payment_id = p.id
    JOIN children ch ON ch.id = p.child_id
    JOIN caretakers c ON c.id = p.primary_caretaker_id`;

const toPayment = (row) => ({
  id: row.id,
  dueOn: row.due_on,
  amountDue: row.amount_due,
  paidOn: row.paid_on,
  amountPaid: row.amount_paid,
  balance: row.balance,
  childName: `${row.child_first_name} ${row.child_last_name}`,
  primaryCaretaker: `${row.primary_first_name} ${row.primary_last_name}`,
});

// A child's payment records for staff, oldest first. Works for removed children too.
export async function getPaymentsForChild(childId) {
  await requireRole("staff");
  if (!/^\d{1,9}$/.test(childId)) return [];
  return (await query(`${SELECT_PAYMENTS} WHERE p.child_id = ? ORDER BY p.due_on, p.id`, [childId])).map(toPayment);
}

// The same records for the child's primary caretaker. Returns nothing for anyone else's child.
export async function getMyChildPayments(childId) {
  const user = await requireRole("caretaker");
  const caretakerId = await getCaretakerId(query, user.id);
  if (!caretakerId || !/^\d{1,9}$/.test(childId)) return [];
  const rows = await query(
    `${SELECT_PAYMENTS} WHERE p.child_id = ? AND ch.primary_caretaker_id = ? AND ch.archived_at IS NULL ORDER BY p.due_on, p.id`,
    [childId, caretakerId]
  );
  return rows.map(toPayment);
}

// ---------------------------------------------------------------------------
// Changes. Each takes `run`, the query function of a transaction, and returns
// { error } when a rule stops it. Payment records are never deleted.
// ---------------------------------------------------------------------------

const SAME_DAY = { error: "This child already has a payment record due on that date. Update that record instead." };

// Staff create a payment record: what is due and when, and what was paid if it
// has been paid already. The child's current primary caretaker is billed.
export async function addPayment(run, staffId, { childId, dueOn, amountDue, paidOn, amountPaid }) {
  const [child] = await run(
    "SELECT id, first_name, last_name, primary_caretaker_id FROM children WHERE id = ? AND archived_at IS NULL FOR UPDATE",
    [childId]
  );
  if (!child) return { error: "This child is not enrolled." };
  const existing = await run("SELECT 1 FROM payments WHERE child_id = ? AND due_on = ?", [child.id, dueOn]);
  if (existing.length > 0) return SAME_DAY;
  await run(
    "INSERT INTO payments (child_id, primary_caretaker_id, due_on, amount_due, paid_on, amount_paid, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [child.id, child.primary_caretaker_id, dueOn, amountDue, paidOn, amountPaid, staffId]
  );
  return { childName: `${child.first_name} ${child.last_name}` };
}

// Staff update a payment record: the due date and amount, and what was paid and when.
export async function updatePayment(run, { paymentId, dueOn, amountDue, paidOn, amountPaid }) {
  const [payment] = await run("SELECT id, child_id FROM payments WHERE id = ? FOR UPDATE", [paymentId]);
  if (!payment) return { error: "Payment record not found." };
  const existing = await run("SELECT 1 FROM payments WHERE child_id = ? AND due_on = ? AND id <> ?", [
    payment.child_id, dueOn, payment.id,
  ]);
  if (existing.length > 0) return SAME_DAY;
  await run("UPDATE payments SET due_on = ?, amount_due = ?, paid_on = ?, amount_paid = ? WHERE id = ?", [
    dueOn, amountDue, paidOn, amountPaid, payment.id,
  ]);
  return {};
}

// A primary caretaker pays toward one of their child's bills by card. The card
// goes to the processor and is not stored; only its last four digits are kept.
// Every attempt is recorded, so a decline returns { declined } instead of
// { error } and the caller must let the transaction commit.
export async function payByCard(run, caretakerId, { paymentId, amount, card }) {
  const [payment] = await run(
    `SELECT p.id, ch.first_name, ch.last_name
       FROM payments p JOIN children ch ON ch.id = p.child_id
      WHERE p.id = ? AND ch.primary_caretaker_id = ? AND ch.archived_at IS NULL FOR UPDATE`,
    [paymentId, caretakerId]
  );
  if (!payment) return { error: "Payment record not found." };

  const result = await authorize(card, amount);
  await run(
    "INSERT INTO payment_transactions (payment_id, paid_by, amount, card_last4, status, processor_ref) VALUES (?, ?, ?, ?, ?, ?)",
    [payment.id, caretakerId, amount, card.number.slice(-4), result.approved ? "Approved" : "Declined", result.reference]
  );
  if (!result.approved) return { declined: result.reason };

  await run("UPDATE payments SET amount_paid = amount_paid + ?, paid_on = CURDATE() WHERE id = ?", [amount, payment.id]);
  return { reference: result.reference, childName: `${payment.first_name} ${payment.last_name}` };
}
