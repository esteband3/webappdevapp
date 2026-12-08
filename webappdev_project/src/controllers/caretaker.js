"use server";

// Controllers for the caretaker area. Each checks the role, cleans and validates
// what the browser sent, and leaves the data work to the models in src/models.

import { ActionError, check, roleAction, toId } from "../lib/action";
import {
  addOtherCaretaker as addOther,
  getCaretakerId,
  removeOtherCaretaker as removeOther,
  restoreOtherCaretaker as restoreOther,
  updateOtherCaretaker as updateOther,
} from "../models/caretakers";
import { createChildRemovalRequest, createChildRequest } from "../models/children";
import { payByCard } from "../models/payments";
import {
  cleanCaretaker,
  cleanCard,
  cleanChildRequest,
  getCardError,
  getCaretakerError,
  getChildRequestError,
  parseAmount,
} from "../lib/validation";

// Runs work(run, caretakerId, user) for a signed-in caretaker with an active profile.
async function caretakerAction(work) {
  return roleAction("caretaker", async (run, user) => {
    const caretakerId = await getCaretakerId(run, user.id);
    if (!caretakerId) throw new ActionError("Your caretaker profile could not be found.");
    return work(run, caretakerId, user);
  });
}

// Asks staff to admit a child. The caretaker asking becomes the primary caretaker.
export async function submitChildRequest(data) {
  return caretakerAction(async (run, caretakerId, user) => {
    const request = cleanChildRequest(data);
    const error = getChildRequestError(request, user);
    if (error) throw new ActionError(error);
    check(await createChildRequest(run, caretakerId, request));
  });
}

// Asks staff to remove a child. Only the child's primary caretaker may ask.
export async function requestChildRemoval(childId, reason) {
  return caretakerAction(async (run, caretakerId) => {
    const text = typeof reason === "string" ? reason.trim() : "";
    if (!text) throw new ActionError("Please give a reason for the removal.");
    if (text.length > 500) throw new ActionError("The reason must be 500 characters or fewer.");
    check(await createChildRemovalRequest(run, caretakerId, toId(childId), text));
  });
}

// Cleans and checks another caretaker's details and the children chosen for them.
function readOtherCaretaker(data, user) {
  const person = cleanCaretaker(data);
  const error = getCaretakerError(person);
  if (error) throw new ActionError(error);
  const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  if (sameName(person.firstName, user.firstName) && sameName(person.lastName, user.lastName)) {
    throw new ActionError("You are already the primary caretaker, so you cannot add yourself as another caretaker.");
  }
  const chosen = Array.isArray(data?.authorizedChildIds) ? data.authorizedChildIds : [];
  const childIds = [...new Set(chosen.map(toId))].filter(Boolean);
  if (childIds.length === 0) throw new ActionError("Please select at least one child for this caretaker.");
  return { person, childIds };
}

// Authorizes someone else to drop off and pick up the caretaker's own children.
export async function addOtherCaretaker(data) {
  return caretakerAction(async (run, caretakerId, user) => {
    const { person, childIds } = readOtherCaretaker(data, user);
    return check(await addOther(run, caretakerId, childIds, person));
  });
}

export async function updateOtherCaretaker(id, data) {
  return caretakerAction(async (run, caretakerId, user) => {
    const { person, childIds } = readOtherCaretaker(data, user);
    check(await updateOther(run, caretakerId, toId(id), childIds, person));
  });
}

// Removes a caretaker from one child, or from all of them when no child is given.
export async function removeOtherCaretaker(id, childId = null) {
  return caretakerAction(async (run, caretakerId) => {
    const child = childId === null ? null : toId(childId);
    check(await removeOther(run, caretakerId, toId(id), child));
  });
}

export async function restoreOtherCaretaker(id) {
  return caretakerAction(async (run, caretakerId) => {
    check(await restoreOther(run, caretakerId, toId(id)));
  });
}

// Pays toward one of the caretaker's own child's bills by credit card.
export async function makePayment(paymentId, data) {
  return caretakerAction(async (run, caretakerId) => {
    const amount = parseAmount(data?.amount);
    if (!amount) throw new ActionError("The amount must be between $0.01 and $9,999.99.");
    const card = cleanCard(data?.card);
    const error = getCardError(card);
    if (error) throw new ActionError(error);

    const result = check(await payByCard(run, caretakerId, { paymentId: toId(paymentId), amount, card }));
    // A declined attempt is kept in the records, so it is returned, not thrown.
    if (result.declined) return { error: `${result.declined} You were not charged.` };
    return { amount, reference: result.reference, childName: result.childName };
  });
}
