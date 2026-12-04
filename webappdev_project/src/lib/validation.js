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
