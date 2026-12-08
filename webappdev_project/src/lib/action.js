import "server-only";
import { revalidatePath } from "next/cache";
import { transaction } from "./db";
import { requireRole } from "./session";

// Thrown to roll back a transaction and show the message to the user.
export class ActionError extends Error {}

// For server actions limited to one role: checks the role, runs work(run, user)
// in a transaction and refreshes that role's pages. Returns { error } on failure.
export async function roleAction(role, work) {
  const user = await requireRole(role);
  try {
    const result = await transaction((run) => work(run, user));
    revalidatePath(`/${role}`, "layout");
    return result ?? {};
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    console.error(`${role} action failed:`, error);
    return { error: "Something went wrong and nothing was changed. Please try again." };
  }
}

// Models return { error } when a rule stops them. This rolls the transaction back.
export function check(result) {
  if (result?.error) throw new ActionError(result.error);
  return result;
}

// Request and record IDs arrive from the browser, so only accept whole numbers.
export const toId = (value) => (/^\d{1,9}$/.test(String(value)) ? Number(value) : 0);
