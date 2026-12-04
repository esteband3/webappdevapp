export const money = (value) => `$${Number(value || 0).toFixed(2)}`;

export const formatSecondaryAddress = (person) => {
  if (!person) return "";
  const street = person.address || person.street || "";
  const cityStateZip = [person.city, person.state].filter(Boolean).join(", ") + (person.zipCode ? ` ${person.zipCode}` : "");
  if (street && cityStateZip.trim()) {
    return `${street}, ${cityStateZip.trim()}`;
  }
  return street || cityStateZip.trim() || "";
};

export const EMPTY_SECONDARY_CARETAKER = {
  firstName: "",
  lastName: "",
  relationship: "",
  email: "",
  phone: "",
  address: "",
  street: "",
  city: "",
  state: "",
  zipCode: "",
};

// Trims the form values and keeps only the fields stored on a secondary caretaker.
export const cleanSecondaryCaretaker = (form) => ({
  firstName: form.firstName.trim(),
  lastName: form.lastName.trim(),
  relationship: form.relationship.trim(),
  email: form.email.trim(),
  phone: form.phone.trim(),
  address: (form.address || form.street || "").trim(),
  street: (form.street || form.address || "").trim(),
  city: (form.city || "").trim(),
  state: (form.state || "").trim(),
  zipCode: (form.zipCode || "").trim(),
});
