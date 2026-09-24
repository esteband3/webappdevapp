"use client";

const STORAGE_KEY = "smart_children_users_v1";
const ARCHIVED_STORAGE_KEY = "smart_children_archived_users_v1";

export const INITIAL_USERS = [
  {
    id: "usr_1",
    firstName: "John",
    lastName: "Smith",
    email: "jsmith@example.com",
    phone: "(555) 234-5678",
    street: "123 Main St",
    city: "Austin",
    state: "TX",
    zipCode: "78701",
    userType: "Caretaker",
    username: "jsmith10",
    status: "Active",
    createdAt: "2026-08-15"
  },
  {
    id: "usr_2",
    firstName: "Maria",
    lastName: "Lopez",
    email: "mlopez@example.com",
    phone: "(555) 876-5432",
    street: "456 Oak Ave",
    city: "Dallas",
    state: "TX",
    zipCode: "75201",
    userType: "Staff Member",
    username: "mlopez25",
    status: "Active",
    createdAt: "2026-08-20"
  },
  {
    id: "usr_3",
    firstName: "Alex",
    lastName: "Garcia",
    email: "agarcia@example.com",
    phone: "(555) 345-6789",
    street: "789 Pine Rd",
    city: "Houston",
    state: "TX",
    zipCode: "77001",
    userType: "Caretaker",
    username: "agarcia31",
    status: "Active",
    createdAt: "2026-09-01"
  }
];

export function getStoredUsers() {
  if (typeof window === "undefined") return INITIAL_USERS;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_USERS;
  } catch (err) {
    console.error("Error reading users from localStorage:", err);
    return INITIAL_USERS;
  }
}

export function saveUsers(users) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.error("Error saving users to localStorage:", err);
  }
}

export function getArchivedUsers() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ARCHIVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading archived users from localStorage:", err);
    return [];
  }
}

export function saveArchivedUsers(users) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ARCHIVED_STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.error("Error saving archived users to localStorage:", err);
  }
}

export function generateUsername(firstName, lastName, currentUsers = []) {
  if (!firstName || !lastName) return "";

  const firstInitial = firstName.trim().charAt(0).toLowerCase();
  const cleanLastName = lastName.trim().toLowerCase().replace(/[^a-z]/g, "");

  const existingUsernames = currentUsers.map((u) => u.username?.toLowerCase()).filter(Boolean);

  for (let number = 10; number <= 99; number++) {
    const candidate = `${firstInitial}${cleanLastName}${number}`;
    if (!existingUsernames.includes(candidate)) {
      return candidate;
    }
  }

  return `${firstInitial}${cleanLastName}${Math.floor(100 + Math.random() * 900)}`;
}

export function addUser(userData) {
  const currentUsers = getStoredUsers();
  const generatedUsername = generateUsername(userData.firstName, userData.lastName, currentUsers);

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    firstName: userData.firstName.trim(),
    lastName: userData.lastName.trim(),
    email: userData.email.trim(),
    phone: userData.phone.trim(),
    street: userData.street.trim(),
    city: userData.city.trim(),
    state: userData.state.trim().toUpperCase(),
    zipCode: userData.zipCode.trim(),
    userType: userData.userType || "Caretaker",
    username: generatedUsername,
    status: "Active",
    createdAt: new Date().toISOString().split("T")[0]
  };

  const updatedList = [newUser, ...currentUsers];
  saveUsers(updatedList);

  // Frontend demo credential. The password is generated for the new account
  // and the user is forced to change it after the first successful login.
  const temporaryPassword = `${newUser.firstName.charAt(0).toUpperCase()}${newUser.lastName.charAt(0).toUpperCase()}${Date.now().toString().slice(-4)}Aa`;
  try {
    // Avoid a top-level circular dependency between authStorage and userStorage.
    import("./authStorage").then(({ registerCredentials }) => {
      registerCredentials(newUser, temporaryPassword);
    });
  } catch {
    // The active directory record is still created for the frontend demo.
  }

  return newUser;
}

export function archiveUser(id) {
  const currentUsers = getStoredUsers();
  const targetUser = currentUsers.find((u) => u.id === id);

  if (!targetUser) return { activeUsers: currentUsers, archivedUsers: getArchivedUsers() };

  const updatedActive = currentUsers.filter((u) => u.id !== id);
  saveUsers(updatedActive);

  const currentArchived = getArchivedUsers();
  const archivedRecord = {
    ...targetUser,
    status: "Archived",
    archivedAt: new Date().toISOString().split("T")[0]
  };

  const updatedArchived = [archivedRecord, ...currentArchived.filter((u) => u.id !== id)];
  saveArchivedUsers(updatedArchived);

  return { activeUsers: updatedActive, archivedUsers: updatedArchived };
}

export function restoreUser(id) {
  const currentArchived = getArchivedUsers();
  const targetUser = currentArchived.find((u) => u.id === id);

  if (!targetUser) return { activeUsers: getStoredUsers(), archivedUsers: currentArchived };

  const updatedArchived = currentArchived.filter((u) => u.id !== id);
  saveArchivedUsers(updatedArchived);

  const currentActive = getStoredUsers();
  const restoredRecord = {
    ...targetUser,
    status: "Active"
  };
  delete restoredRecord.archivedAt;

  const updatedActive = [restoredRecord, ...currentActive.filter((u) => u.id !== id)];
  saveUsers(updatedActive);

  return { activeUsers: updatedActive, archivedUsers: updatedArchived };
}

export function deleteUser(id) {
  return archiveUser(id);
}

export function getUserById(id) {
  const currentUsers = getStoredUsers();
  return currentUsers.find((u) => u.id === id) || null;
}

export function updateUser(id, updatedFields) {
  const currentUsers = getStoredUsers();
  let updatedUser = null;

  const updatedList = currentUsers.map((user) => {
    if (user.id === id) {
      updatedUser = {
        ...user,
        email: updatedFields.email ? updatedFields.email.trim() : user.email,
        phone: updatedFields.phone ? updatedFields.phone.trim() : user.phone,
        street: updatedFields.street ? updatedFields.street.trim() : user.street,
        city: updatedFields.city ? updatedFields.city.trim() : user.city,
        state: updatedFields.state ? updatedFields.state.trim().toUpperCase() : user.state,
        zipCode: updatedFields.zipCode ? updatedFields.zipCode.trim() : user.zipCode,
        updatedAt: new Date().toISOString().split("T")[0]
      };
      return updatedUser;
    }
    return user;
  });

  saveUsers(updatedList);
  return updatedUser;
}
