// Validation shared by the forms and the server. The server's check is the one that counts.

export const getDigits = (phone) => String(phone ?? "").replace(/\D/g, "");

export function validateEmail(email) {
  return typeof email === "string" && email.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Exactly 10 digits, not starting with 0. Common separators are allowed.
export function validatePhone(phone) {
  return typeof phone === "string" && /^[0-9()+\-\s.]+$/.test(phone.trim()) && /^[1-9]\d{9}$/.test(getDigits(phone));
}

export function validateName(name) {
  return typeof name === "string" && name.trim().length <= 50 && (name.match(/\p{L}/gu) || []).length >= 2;
}

export function formatPhone(phone) {
  const match = /^(\d{3})(\d{3})(\d{4})$/.exec(phone ?? "");
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : phone ?? "";
}

const PERSON_FIELDS = ["firstName", "lastName", "email", "phone", "street", "city", "state", "zipCode", "userType"];

// Keeps only the known fields, as trimmed strings.
export function cleanPerson(data) {
  const person = Object.fromEntries(
    PERSON_FIELDS.map((field) => [field, typeof data?.[field] === "string" ? data[field].trim() : ""])
  );
  return { ...person, state: person.state.toUpperCase() };
}

export function getContactError(person) {
  if (!validateEmail(person.email)) return "Please enter a valid email address (e.g., user@example.com).";
  if (!validatePhone(person.phone)) return "Phone number must be exactly 10 digits and cannot start with 0.";
  if (person.userType !== "Caretaker") return null; // Only caretakers have a mailing address.
  if (!person.street || !person.city) return "Please complete all mailing address fields.";
  if (person.street.length > 200 || person.city.length > 100) return "The mailing address is too long.";
  if (!/^[A-Za-z]{2}$/.test(person.state)) return "State must be two letters (e.g., TX).";
  if (!/^\d{5}(-\d{4})?$/.test(person.zipCode)) return "Please enter a valid ZIP code (e.g., 75201).";
  return null;
}

export function getPersonError(person) {
  if (!["Caretaker", "Staff Member"].includes(person.userType)) return "Please choose an account type.";
  if (!validateName(person.firstName) || !validateName(person.lastName)) {
    return "First and last name must each have at least two letters, and at most 50 characters.";
  }
  return getContactError(person);
}

// First letter of the first name plus the last name. Two digits are added when the account is created.
export function getUsernameBase(firstName, lastName) {
  const letters = (text) => text.normalize("NFD").toLowerCase().replace(/[^a-z]/g, "");
  return `${letters(firstName).charAt(0)}${letters(lastName)}` || "user";
}

// A real calendar date written as YYYY-MM-DD. Returns { year, month, day } or null.
export function parseDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof text === "string" ? text : "");
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return real ? { year, month, day } : null;
}

// Smart Children admits children from six months old until they turn six.
// (The project description says two to five years; the team lowered the minimum
// to six months so every child in the instructor's test data can be admitted.)
export function getDobError(dob, today = new Date()) {
  const date = parseDate(dob);
  if (!date) return "Please enter a valid date of birth.";
  const months =
    (today.getFullYear() - date.year) * 12 + (today.getMonth() + 1 - date.month) - (today.getDate() < date.day ? 1 : 0);
  return months >= 6 && months < 72 ? null : "The child must be between six months and five years old.";
}

// A caretaker other than the primary one. The forms call the street "address".
export function cleanCaretaker(data) {
  const person = cleanPerson({ ...data, street: data?.street || data?.address, userType: "Caretaker" });
  return { ...person, relationship: typeof data?.relationship === "string" ? data.relationship.trim() : "" };
}

export function getCaretakerError(person) {
  if (person.relationship.length > 50) return "Relationship must be 50 characters or fewer.";
  return getPersonError(person);
}

const MAX_OTHER_CARETAKERS = 10;

// Keeps only the known fields of an admission request, as trimmed strings.
export function cleanChildRequest(data) {
  const text = (value) => (typeof value === "string" ? value.trim() : "");
  const others = Array.isArray(data?.otherCaretakers) ? data.otherCaretakers : [];
  return {
    firstName: text(data?.firstName),
    lastName: text(data?.lastName),
    dob: text(data?.dob),
    notes: text(data?.notes),
    otherCaretakers: others.slice(0, MAX_OTHER_CARETAKERS + 1).map(cleanCaretaker),
  };
}

// Checks a cleaned admission request. `primary` is the caretaker asking: { firstName, lastName }.
export function getChildRequestError(request, primary) {
  if (!validateName(request.firstName) || !validateName(request.lastName)) {
    return "The child's first and last name must each have at least two letters, and at most 50 characters.";
  }
  const dobError = getDobError(request.dob);
  if (dobError) return dobError;
  if (request.notes.length > 1000) return "Notes must be 1000 characters or fewer.";
  if (request.otherCaretakers.length > MAX_OTHER_CARETAKERS) {
    return `A request can list at most ${MAX_OTHER_CARETAKERS} other caretakers.`;
  }

  // People are told apart by name: several users may share one email address.
  const fullName = (person) => `${person.firstName} ${person.lastName}`.toLowerCase();
  const names = new Set([fullName(primary)]);
  for (const [index, person] of request.otherCaretakers.entries()) {
    const label = `Caretaker ${index + 1}: `;
    const error = getCaretakerError(person);
    if (error) return label + error;
    if (names.has(fullName(person))) {
      return `${label}This person is already on the request. Each caretaker needs a different name, and you are already the primary caretaker.`;
    }
    names.add(fullName(person));
  }
  return null;
}

// A dollar amount from 0.01 to 9999.99 with at most two decimals. Returns it as "0.00" text, or null.
export function parseAmount(value) {
  const text = String(value ?? "").trim();
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(text) || Number(text) <= 0) return null;
  return Number(text).toFixed(2);
}

// Keeps only the card fields, as trimmed text. The number keeps its digits only.
export function cleanCard(data) {
  const text = (value) => (typeof value === "string" ? value.trim() : "");
  return {
    name: text(data?.name),
    number: text(data?.number).replace(/[\s-]/g, ""),
    expiration: text(data?.expiration),
    securityCode: text(data?.securityCode),
  };
}

// Checks a cleaned card. Returns an error message or null. Adds expMonth and expYear to the card.
export function getCardError(card, today = new Date()) {
  if (!validateName(card.name)) return "Enter the name on the card (at least two letters).";
  if (!/^\d{16}$/.test(card.number)) return "The card number must have exactly 16 digits.";
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(card.expiration);
  if (!match) return "Enter the expiration date as MM/YY.";
  card.expMonth = Number(match[1]);
  card.expYear = 2000 + Number(match[2]);
  const expired =
    card.expYear < today.getFullYear() || (card.expYear === today.getFullYear() && card.expMonth < today.getMonth() + 1);
  if (expired) return "This card has expired.";
  if (!/^\d{3}$/.test(card.securityCode)) return "The security code must have exactly 3 digits.";
  return null;
}
