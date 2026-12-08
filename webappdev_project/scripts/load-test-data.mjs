// Loads context/TestData.xlsx into the database through the app's own models and
// validation, the same code the admin, staff and caretaker pages run. Nothing is
// written with hand-made SQL, so every rule applies and bad rows are refused.
//
//   npm run load-test-data -- --check     reads and checks the file, changes nothing
//   npm run load-test-data                loads it; needs TEST_DATA_EMAIL in .env.local
//
// TEST_DATA_EMAIL is the one address used for every user. Each new account's
// username and temporary password are emailed there and are never printed.
// It is safe to run again: anything already loaded is skipped, so children who
// were too young can be loaded after their second birthday.
//
// The file is never changed. Its known misspellings are corrected below.
import { execFileSync } from "node:child_process";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

register("./app-modules.mjs", import.meta.url);
const load = (path) => import(new URL(`../src/${path}.js`, import.meta.url));
const { query, transaction } = await load("lib/db");
const { sendNewAccount } = await load("lib/mail");
const v = await load("lib/validation");
const { createUser } = await load("models/users");
const { admitChild, createChildRequest } = await load("models/children");
const { recordAttendance } = await load("models/attendance");
const { addPayment } = await load("models/payments");

const FILE = fileURLToPath(new URL("../context/TestData.xlsx", import.meta.url));
const CHECK_ONLY = process.argv.includes("--check");
const EMAIL = (process.env.TEST_DATA_EMAIL || "").trim();

// "sheet: name as written" -> the correct name. Checked against the other sheets.
const CORRECTIONS = {
  "Children: Satiago Garcia": "Santiago Garcia", // an other caretaker of Camila Garcia
  "Children: Beatric Lorenzo": "Beatrice Lorenzo", // the primary caretaker of Juliana Lorenzo
  "Attendance: Juliyan Yu": "Julian Yu",
  "Payment: Juliyan Yu": "Julian Yu",
  "Payment: Julian Marcoa": "Julian Marcos",
  "Payment: Elaenor Davis": "Eleanor Davis",
  "Payment: Judy Smothson": "Judy Smithson",
};
// Three addresses have no state. They are in Seattle.
const STATE_OF_CITY = { seattle: "WA" };

// ---------------------------------------------------------------------------
// Reading the spreadsheet
// ---------------------------------------------------------------------------

const unzip = (path) => execFileSync("unzip", ["-p", FILE, path], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const decode = (text) =>
  text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const strings = [...unzip("xl/sharedStrings.xml").matchAll(/<si>(.*?)<\/si>/gs)].map((si) =>
  decode([...si[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((t) => t[1]).join(""))
);
const sheetPaths = Object.fromEntries(
  [...unzip("xl/workbook.xml").matchAll(/<sheet name="([^"]+)" sheetId="\d+" r:id="rId(\d+)"/g)].map((m) => [m[1], `xl/worksheets/sheet${m[2]}.xml`])
);

// Rows of a sheet as { A: "...", B: "..." } with their row number, skipping the header rows.
function readSheet(name, headerRows) {
  const rows = [];
  for (const [, number, body] of unzip(sheetPaths[name]).matchAll(/<row r="(\d+)"[^>]*>(.*?)<\/row>/gs)) {
    const cells = { row: Number(number) };
    for (const [, column, attributes, value] of body.matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(?:<f>.*?<\/f>)?(?:<v>(.*?)<\/v>)?<\/c>)/gs)) {
      if (value) cells[column] = (attributes.includes('t="s"') ? strings[Number(value)] : decode(value)).trim();
    }
    if (Number(number) > headerRows) rows.push(cells);
  }
  return rows;
}

const corrected = new Map();
function fixName(sheet, first, last) {
  const written = `${first} ${last}`;
  const right = CORRECTIONS[`${sheet}: ${written}`];
  if (!right) return { firstName: first, lastName: last };
  corrected.set(`${sheet} sheet: "${written}" read as "${right}"`, (corrected.get(`${sheet} sheet: "${written}" read as "${right}"`) || 0) + 1);
  const [firstName, lastName] = right.split(" ");
  return { firstName, lastName };
}
const key = (person) => `${person.firstName} ${person.lastName}`.toLowerCase();

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function isoDate(text) {
  const match = /^([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})$/.exec(text || "");
  const month = match ? MONTHS.indexOf(match[1].toLowerCase()) + 1 : 0;
  return month ? `${match[3]}-${String(month).padStart(2, "0")}-${match[2].padStart(2, "0")}` : "";
}
function time24(text) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(text || "");
  if (!match) return "";
  const hour = (Number(match[1]) % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0);
  return `${String(hour).padStart(2, "0")}:${match[2]}`;
}
// "4464 Whitman Ave, Seattle WA 98103", "1920 4th Ave, Seattle, WA 98101" or "7721 57th Ave NE, Seattle 98115"
function parseAddress(text) {
  const match = /^([^,]+),\s*([A-Za-z .]+?)(?:,?\s+([A-Z]{2}))?\s+(\d{5})$/.exec(text || "");
  if (!match) return {};
  return { street: match[1].trim(), city: match[2].trim(), state: match[3] || STATE_OF_CITY[match[2].trim().toLowerCase()] || "", zipCode: match[4] };
}

const staff = readSheet("Staff", 1).map((r) => ({ row: r.row, userType: "Staff Member", firstName: r.A, lastName: r.B, phone: r.C, email: EMAIL }));
const caretakers = readSheet("CareTakers", 1).map((r) => ({
  row: r.row, userType: "Caretaker", firstName: r.A, lastName: r.B, phone: r.C, email: EMAIL, ...parseAddress(r.D),
}));
const caretakerByName = new Map(caretakers.map((person) => [key(person), person]));

const children = [];
for (const r of readSheet("Children", 2)) {
  if (r.A) children.push({ row: r.row, firstName: r.A, lastName: r.B, dob: isoDate(r.C), primary: fixName("Children", r.D, r.E), others: [] });
  if (r.F) children.at(-1).others.push(fixName("Children", r.F, r.G));
}

const attendance = [];
let current = null;
for (const r of readSheet("Attendance", 2)) {
  if (r.A) current = fixName("Attendance", r.A, r.B);
  attendance.push({
    row: r.row, child: current, firstName: r.C, lastName: r.D,
    action: /^drop/i.test(r.E) ? "Drop-off" : /^pick/i.test(r.E) ? "Pick-up" : r.E,
    date: isoDate(r.F), time: time24(r.G),
  });
}
attendance.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`) || a.row - b.row);

const payments = [];
current = null;
for (const r of readSheet("Payment", 2)) {
  if (r.A) current = fixName("Payment", r.A, r.B);
  payments.push({ row: r.row, child: current, dueOn: isoDate(r.C), amountDue: r.D, paidOn: isoDate(r.E), amountPaid: r.F || "" });
}

// ---------------------------------------------------------------------------
// Checking and loading
// ---------------------------------------------------------------------------

const done = {}; // what happened, counted by kind
const refused = []; // rows the app's rules would not accept
const count = (kind) => (done[kind] = (done[kind] || 0) + 1);
const refuse = (sheet, row, what, why) => refused.push(`${sheet} row ${row}: ${what}. ${why}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

console.log(`Read ${staff.length} staff, ${caretakers.length} caretakers, ${children.length} children, ${attendance.length} attendance rows and ${payments.length} payment rows.`);
if (!CHECK_ONLY && !v.validateEmail(EMAIL)) {
  console.error("Set TEST_DATA_EMAIL in .env.local to the one email address to use for every user, or run with --check.");
  process.exit(1);
}

// --- Accounts, as an administrator adds them --------------------------------
const findUser = async (person, role) => {
  const table = role === "staff" ? "staff" : "caretakers";
  const [row] = await query(
    `SELECT p.${role === "staff" ? "user_id" : "id"} AS id FROM ${table} p JOIN users u ON u.id = p.user_id
      WHERE u.role = ? AND u.archived_at IS NULL AND p.first_name = ? AND p.last_name = ?`,
    [role, person.firstName, person.lastName]
  );
  return row?.id ?? null;
};

for (const entry of [...staff, ...caretakers]) {
  const role = entry.userType === "Staff Member" ? "staff" : "caretaker";
  const sheet = role === "staff" ? "Staff" : "CareTakers";
  const person = v.cleanPerson({ ...entry, email: EMAIL || "check@example.com" });
  const error = v.getPersonError(person);
  if (error) {
    refuse(sheet, entry.row, `${entry.firstName} ${entry.lastName}`, error);
    continue;
  }
  if (await findUser(person, role)) {
    count(`${role} accounts already there`);
    continue;
  }
  if (CHECK_ONLY) {
    count(`${role} accounts to add`);
    continue;
  }
  // The email is sent before the account is saved, exactly as when an administrator adds a user.
  await transaction(async (run) => {
    const { username, password } = await createUser(run, person);
    await sendNewAccount(person.email, { firstName: person.firstName, username, password });
  });
  count(`${role} accounts added`);
  await sleep(1500); // go easy on the mail server
}

// Staff actions below are recorded under the first staff member in the file.
const staffId = staff[0] ? await findUser(staff[0], "staff") : null;

// --- Children, as their primary caretaker asks and a staff member approves ---
const childIds = new Map();
for (const child of children) {
  const name = `${child.firstName} ${child.lastName}`;
  const primaryId = await findUser(child.primary, "caretaker");
  const request = v.cleanChildRequest({
    firstName: child.firstName,
    lastName: child.lastName,
    dob: child.dob,
    otherCaretakers: child.others.map((other) => ({ ...(caretakerByName.get(key(other)) || other), email: EMAIL || "check@example.com" })),
  });
  if (!caretakerByName.has(key(child.primary))) {
    refuse("Children", child.row, name, `The primary caretaker ${child.primary.firstName} ${child.primary.lastName} is not in the CareTakers sheet.`);
    continue;
  }
  const error = v.getChildRequestError(request, child.primary);
  if (error) {
    refuse("Children", child.row, `${name} (born ${child.dob})`, error);
    continue;
  }
  if (primaryId) {
    const [existing] = await query(
      "SELECT id FROM children WHERE first_name = ? AND last_name = ? AND primary_caretaker_id = ? AND archived_at IS NULL",
      [child.firstName, child.lastName, primaryId]
    );
    if (existing) {
      childIds.set(key(child), existing.id);
      count("children already there");
      continue;
    }
  }
  if (CHECK_ONLY) {
    childIds.set(key(child), 0);
    count("children to admit");
    continue;
  }
  const result = await transaction(async (run) => {
    const asked = await createChildRequest(run, primaryId, request);
    if (asked.error) return asked;
    const [pending] = await run(
      "SELECT id FROM child_requests WHERE requested_by = ? AND status = 'Pending' AND first_name = ? AND last_name = ?",
      [primaryId, child.firstName, child.lastName]
    );
    const admitted = await admitChild(run, pending.id, staffId);
    if (admitted.error) throw new Error(admitted.error); // roll the request back too
    const [row] = await run("SELECT created_child_id AS id FROM child_requests WHERE id = ?", [pending.id]);
    return row;
  }).catch((error) => ({ error: error.message }));
  if (result.error) {
    refuse("Children", child.row, name, result.error);
    continue;
  }
  childIds.set(key(child), result.id);
  count("children admitted");
}

// --- Attendance, as a staff member records it --------------------------------
for (const record of attendance) {
  const what = `${record.action} of ${record.child.firstName} ${record.child.lastName} by ${record.firstName} ${record.lastName} on ${record.date} at ${record.time}`;
  if (!childIds.has(key(record.child))) {
    count("attendance rows waiting for a child who is not admitted");
    continue;
  }
  if (!v.parseDate(record.date) || !record.time || !["Drop-off", "Pick-up"].includes(record.action) || !v.validateName(record.firstName) || !v.validateName(record.lastName)) {
    refuse("Attendance", record.row, what, "The date, time, activity or name is not valid.");
    continue;
  }
  const childId = childIds.get(key(record.child));
  const when = `${record.date} ${record.time}`;
  const [existing] = await query("SELECT 1 FROM attendance WHERE child_id = ? AND event_type = ? AND occurred_at = ?", [childId, record.action, `${when}:00`]);
  if (existing) {
    count("attendance rows already there");
    continue;
  }
  if (CHECK_ONLY) {
    count("attendance rows to record");
    continue;
  }
  const result = await transaction((run) => recordAttendance(run, staffId, { childId, action: record.action, firstName: record.firstName, lastName: record.lastName, when }));
  if (result.error) refuse("Attendance", record.row, what, result.error);
  else count("attendance rows recorded");
}

// --- Payment records, as a staff member adds them ----------------------------
const today = new Date().toLocaleDateString("en-CA");
for (const payment of payments) {
  const what = `${payment.child.firstName} ${payment.child.lastName}, due ${payment.dueOn}`;
  if (!childIds.has(key(payment.child))) {
    count("payment rows waiting for a child who is not admitted");
    continue;
  }
  const amountDue = v.parseAmount(payment.amountDue);
  const paid = payment.paidOn || payment.amountPaid;
  const amountPaid = paid ? v.parseAmount(payment.amountPaid) : "0.00";
  if (!v.parseDate(payment.dueOn) || !amountDue || !amountPaid || (paid && (!v.parseDate(payment.paidOn) || payment.paidOn > today))) {
    refuse("Payment", payment.row, what, "The dates or amounts are not valid.");
    continue;
  }
  const childId = childIds.get(key(payment.child));
  const [existing] = await query("SELECT 1 FROM payments WHERE child_id = ? AND due_on = ?", [childId, payment.dueOn]);
  if (existing) {
    count("payment rows already there");
    continue;
  }
  if (CHECK_ONLY) {
    count("payment rows to add");
    continue;
  }
  const result = await transaction((run) => addPayment(run, staffId, { childId, dueOn: payment.dueOn, amountDue, paidOn: payment.paidOn || null, amountPaid }));
  if (result.error) refuse("Payment", payment.row, what, result.error);
  else count("payment rows added");
}

// ---------------------------------------------------------------------------
console.log(CHECK_ONLY ? "\nCheck only. Nothing was changed." : "\nDone.");
for (const [kind, total] of Object.entries(done)) console.log(`  ${String(total).padStart(4)} ${kind}`);
if (corrected.size) {
  console.log("\nMisspellings corrected while reading (the file is unchanged):");
  for (const [what, total] of corrected) console.log(`  ${what}`);
}
if (refused.length) {
  console.log(`\nRefused by the app's rules (${refused.length}):`);
  for (const line of refused) console.log(`  ${line}`);
}
await globalThis.mysqlPool?.end();
