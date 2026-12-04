export const PASSWORD_RULES =
  "Password must have at least 6 characters, one uppercase letter, one lowercase letter, and one number.";

// Used by the forms and again on the server. Returns an error message or null.
export function getPasswordError(password) {
  if (typeof password !== "string" || password.length < 6) return PASSWORD_RULES;
  if (password.length > 128) return "Password must be 128 characters or fewer.";
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) return PASSWORD_RULES;
  return null;
}
