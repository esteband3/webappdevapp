// A negative amount is a credit, shown as -$50.00.
export const money = (value) => `${Number(value) < 0 ? "-" : ""}$${Math.abs(Number(value || 0)).toFixed(2)}`;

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
