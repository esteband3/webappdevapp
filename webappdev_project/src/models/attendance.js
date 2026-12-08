import "server-only";
import { getCaretakerId } from "./caretakers";
import { query } from "../lib/db";
import { requireRole } from "../lib/session";
import { parseDate } from "../lib/validation";

const SELECT_ATTENDANCE = `
  SELECT a.id, a.event_type, DATE_FORMAT(a.occurred_at, '%Y-%m-%d') AS day, DATE_FORMAT(a.occurred_at, '%l:%i %p') AS time,
         ch.id AS child_id, ch.first_name AS child_first_name, ch.last_name AS child_last_name,
         c.first_name AS caretaker_first_name, c.last_name AS caretaker_last_name
    FROM attendance a
    JOIN children ch ON ch.id = a.child_id
    JOIN caretakers c ON c.id = a.caretaker_id`;

const toRecord = (row) => ({
  id: row.id,
  action: row.event_type,
  date: row.day,
  time: row.time,
  childId: row.child_id,
  childFirstName: row.child_first_name,
  childLastName: row.child_last_name,
  caretakerFirstName: row.caretaker_first_name,
  caretakerLastName: row.caretaker_last_name,
});

// Everything recorded on one day (YYYY-MM-DD), earliest first.
export async function getAttendanceByDay(day) {
  await requireRole("staff");
  if (!parseDate(day)) return [];
  const rows = await query(
    `${SELECT_ATTENDANCE} WHERE a.occurred_at >= ? AND a.occurred_at < ? + INTERVAL 1 DAY ORDER BY a.occurred_at, a.id`,
    [day, day]
  );
  return rows.map(toRecord);
}

// A child's whole attendance record, newest first. Works for removed children too.
export async function getAttendanceForChild(childId) {
  await requireRole("staff");
  if (!/^\d{1,9}$/.test(childId)) return [];
  const rows = await query(`${SELECT_ATTENDANCE} WHERE a.child_id = ? ORDER BY a.occurred_at DESC, a.id DESC`, [childId]);
  return rows.map(toRecord);
}

// The same record for the child's primary caretaker. Returns nothing for anyone else's child.
export async function getMyChildAttendance(childId) {
  const user = await requireRole("caretaker");
  const caretakerId = await getCaretakerId(query, user.id);
  if (!caretakerId || !/^\d{1,9}$/.test(childId)) return [];
  const rows = await query(
    `${SELECT_ATTENDANCE}
      WHERE a.child_id = ? AND ch.primary_caretaker_id = ? AND ch.archived_at IS NULL
      ORDER BY a.occurred_at DESC, a.id DESC`,
    [childId, caretakerId]
  );
  return rows.map(toRecord);
}

// Enrolled children for the staff forms.
export async function getEnrolledChildren() {
  await requireRole("staff");
  const rows = await query(
    "SELECT id, first_name, last_name FROM children WHERE archived_at IS NULL ORDER BY first_name, last_name, id"
  );
  return rows.map((row) => ({ id: row.id, firstName: row.first_name, lastName: row.last_name }));
}

// Records a drop-off or pick-up, inside a transaction (`run`). The person must be
// the child's primary caretaker or one of the child's current other caretakers.
// `when` is "YYYY-MM-DD HH:MM" for something that already happened, or null for now.
// Returns { error } when a rule stops it.
export async function recordAttendance(run, staffId, { childId, action, firstName, lastName, when = null }) {
  const [clock] = await run(
    `SELECT DATE_FORMAT(COALESCE(?, NOW()), '%Y-%m-%d %H:%i:%s') AS at,
            DATE_FORMAT(COALESCE(?, NOW()), '%Y-%m-%d') AS day,
            DATE_FORMAT(COALESCE(?, NOW()), '%l:%i %p') AS time,
            COALESCE(?, NOW()) > NOW() AS future`,
    [when, when, when, when]
  );
  if (clock.future) return { error: "The date and time cannot be in the future." };

  const [child] = await run(
    "SELECT id, first_name, last_name, primary_caretaker_id FROM children WHERE id = ? AND archived_at IS NULL FOR UPDATE",
    [childId]
  );
  if (!child) return { error: "This child is not enrolled." };
  const childName = `${child.first_name} ${child.last_name}`;

  const [caretaker] = await run(
    `SELECT c.id, c.first_name, c.last_name FROM caretakers c
      WHERE c.first_name = ? AND c.last_name = ? AND c.archived_at IS NULL
        AND (c.id = ? OR EXISTS (SELECT 1 FROM child_caretakers cc
                                  WHERE cc.caretaker_id = c.id AND cc.child_id = ? AND cc.removed_at IS NULL))
      ORDER BY c.id = ? DESC`,
    [firstName, lastName, child.primary_caretaker_id, child.id, child.primary_caretaker_id]
  );
  if (!caretaker) {
    const verb = action === "Drop-off" ? "drop off" : "pick up";
    return { error: `${firstName} ${lastName} is not an authorized caretaker for ${childName} and may not ${verb} this child. Nothing was recorded.` };
  }

  // What happened last on that day, up to that time.
  const [last] = await run(
    "SELECT event_type FROM attendance WHERE child_id = ? AND occurred_at >= ? AND occurred_at <= ? ORDER BY occurred_at DESC, id DESC",
    [child.id, clock.day, clock.at]
  );
  if (action === "Drop-off" && last?.event_type === "Drop-off") {
    return { error: `${childName} had already been dropped off on ${clock.day} and not picked up yet.` };
  }
  if (action === "Pick-up" && last?.event_type !== "Drop-off") {
    return { error: `${childName} was not at the facility at that time on ${clock.day}, so there is no one to pick up.` };
  }

  await run("INSERT INTO attendance (child_id, caretaker_id, event_type, occurred_at, recorded_by) VALUES (?, ?, ?, ?, ?)", [
    child.id, caretaker.id, action, clock.at, staffId,
  ]);
  return { childName, caretakerName: `${caretaker.first_name} ${caretaker.last_name}`, date: clock.day, time: clock.time };
}
