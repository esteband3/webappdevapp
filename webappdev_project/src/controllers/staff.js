"use server";

// Controllers for the staff area. Each checks the role and leaves the data work
// to the models in src/models.

import { ActionError, check, roleAction, toId } from "../lib/action";
import { recordAttendance as saveAttendance } from "../models/attendance";
import { addPayment as addBill, updatePayment as updateBill } from "../models/payments";
import { parseAmount, parseDate, validateName } from "../lib/validation";
import { admitChild, rejectChildRequest as rejectRequest, removeChild } from "../models/children";

export async function approveChildRequest(id) {
  return roleAction("staff", async (run, staff) => check(await admitChild(run, toId(id), staff.id)));
}

export async function approveChildRemoval(id) {
  return roleAction("staff", async (run, staff) => check(await removeChild(run, toId(id), staff.id)));
}

export async function rejectChildRequest(id) {
  return roleAction("staff", async (run, staff) => check(await rejectRequest(run, "admission", toId(id), staff.id)));
}

export async function rejectChildRemoval(id) {
  return roleAction("staff", async (run, staff) => check(await rejectRequest(run, "removal", toId(id), staff.id)));
}

// Records a drop-off or pick-up after checking the child and the person bringing them.
export async function recordAttendance(data) {
  return roleAction("staff", async (run, staff) => {
    const text = (value) => (typeof value === "string" ? value.trim() : "");
    const record = {
      childId: toId(data?.childId),
      action: text(data?.action),
      firstName: text(data?.firstName),
      lastName: text(data?.lastName),
    };
    if (!record.childId) throw new ActionError("Please choose a child.");
    if (!["Drop-off", "Pick-up"].includes(record.action)) throw new ActionError("Please choose drop-off or pick-up.");
    if (!validateName(record.firstName) || !validateName(record.lastName)) {
      throw new ActionError("Enter the caretaker's first and last name (at least two letters each).");
    }
    // The date and time are only filled in for something that already happened.
    const date = text(data?.date);
    const time = text(data?.time);
    if (date || time) {
      if (!parseDate(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        throw new ActionError("Enter both a valid date and a valid time, or leave both empty to use the current time.");
      }
      record.when = `${date} ${time}`;
    }
    return check(await saveAttendance(run, staff.id, record));
  });
}

// Cleans and checks a payment record. The paid date and amount are both empty until something is paid.
function readBill(data) {
  const text = (value) => String(value ?? "").trim();
  const dueOn = text(data?.dueOn);
  if (!parseDate(dueOn)) throw new ActionError("Please enter a valid due date.");
  const amountDue = parseAmount(data?.amountDue);
  if (!amountDue) throw new ActionError("The amount due must be between $0.01 and $9,999.99.");

  const paidOn = text(data?.paidOn);
  const paidText = text(data?.amountPaid);
  const nothingPaid = !paidOn && (!paidText || Number(paidText) === 0);
  if (nothingPaid) return { dueOn, amountDue, paidOn: null, amountPaid: "0.00" };

  const amountPaid = parseAmount(paidText);
  if (!parseDate(paidOn) || !amountPaid) {
    throw new ActionError("Enter both the paid date and an amount paid between $0.01 and $9,999.99, or leave both empty.");
  }
  if (paidOn > new Date().toLocaleDateString("en-CA")) throw new ActionError("The paid date cannot be in the future.");
  return { dueOn, amountDue, paidOn, amountPaid };
}

export async function addPayment(data) {
  return roleAction("staff", async (run, staff) => {
    const childId = toId(data?.childId);
    if (!childId) throw new ActionError("Please choose a child.");
    return check(await addBill(run, staff.id, { childId, ...readBill(data) }));
  });
}

export async function updatePayment(id, data) {
  return roleAction("staff", async (run) => check(await updateBill(run, { paymentId: toId(id), ...readBill(data) })));
}
