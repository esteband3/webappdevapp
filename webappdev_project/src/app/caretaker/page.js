"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearAuth, getAuth, changePassword } from "../../utils/authStorage";
import { getStoredUsers } from "../../utils/userStorage";
import {
  getChildrenForCaretaker,
  submitChildAddRequest,
  submitChildRemoveRequest,
  addSecondaryCaretaker,
  addSecondaryCaretakerForChildren,
  syncSecondaryCaretakerAuthorization,
  removeSecondaryCaretakerFromAll,
  removeSecondaryCaretaker,
  updateSecondaryCaretaker,
  getArchivedSecondaryCaretakers,
  restoreArchivedSecondaryCaretaker,
  deleteArchivedSecondaryCaretaker,
  getAttendanceForChild,
  getPaymentsForChild,
  makePayment,
  createDirectPayment,
} from "../../utils/caretakerStorage";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

export default function CaretakerHome() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [auth, setAuth] = useState(null);
  const [children, setChildren] = useState([]);
  const [activeTab, setActiveTab] = useState("home");
  const [selectedChild, setSelectedChild] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [secondary, setSecondary] = useState({ firstName: "", lastName: "", relationship: "", email: "", phone: "", address: "" });
  const [editingSecondary, setEditingSecondary] = useState(null);
  const [addChild, setAddChild] = useState({ firstName: "", lastName: "", dob: "", notes: "" });
  const [removeReason, setRemoveReason] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [card, setCard] = useState({ name: "", number: "", expiration: "", security: "" });
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [showAddSecondary, setShowAddSecondary] = useState(false);
  const [profileSecondaryChildIds, setProfileSecondaryChildIds] = useState([]);
  const [archivedSecondaryList, setArchivedSecondaryList] = useState([]);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ newPassword: "", confirmPassword: "" });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [secondaryToRemove, setSecondaryToRemove] = useState(null);

  useEffect(() => {
    setMounted(true);
    const current = getAuth();
    if (!current) {
      router.push("/login");
      return;
    }
    setAuth(current);
    if (current.role === "caretaker") {
      const caretakerChildren = getChildrenForCaretaker(current);
      setChildren(caretakerChildren);
      if (caretakerChildren.length > 0) {
        setProfileSecondaryChildIds(caretakerChildren.map((c) => c.id));
      }
      setArchivedSecondaryList(getArchivedSecondaryCaretakers());
    }
  }, [router]);

  const refresh = () => {
    if (auth) {
      const updated = getChildrenForCaretaker(auth);
      setChildren(updated);
      if (updated.length > 0 && profileSecondaryChildIds.length === 0) {
        setProfileSecondaryChildIds(updated.map((c) => c.id));
      }
      setArchivedSecondaryList(getArchivedSecondaryCaretakers());
    }
  };

  const caretakerProfile = useMemo(() => {
    if (!auth) return null;
    const users = getStoredUsers();
    const found = users.find(
      (u) =>
        u.username?.toLowerCase() === auth.username?.toLowerCase() ||
        u.email?.toLowerCase() === auth.email?.toLowerCase()
    );
    return found || auth;
  }, [auth]);

  const filteredChildren = useMemo(
    () =>
      children.filter((child) =>
        child?.id &&
        `${child.firstName || ""} ${child.lastName || ""}`
          .toLowerCase()
          .includes(search.toLowerCase().trim())
      ),
    [children, search]
  );

  const allSecondaryCaretakers = useMemo(() => {
    const map = new Map();
    children.forEach((child) => {
      if (child.otherCaretakers && child.otherCaretakers.length > 0) {
        child.otherCaretakers.forEach((c) => {
          const key = c.email ? c.email.trim().toLowerCase() : `${c.firstName} ${c.lastName}`.trim().toLowerCase();
          if (!map.has(key)) {
            map.set(key, {
              ...c,
              authorizedChildIds: [child.id],
              authorizedChildren: [{ id: child.id, name: `${child.firstName} ${child.lastName}` }],
            });
          } else {
            const existing = map.get(key);
            if (!existing.authorizedChildIds.includes(child.id)) {
              existing.authorizedChildIds.push(child.id);
              existing.authorizedChildren.push({ id: child.id, name: `${child.firstName} ${child.lastName}` });
            }
          }
        });
      }
    });
    return Array.from(map.values());
  }, [children]);

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");
    const { newPassword, confirmPassword } = passwordForm;

    if (newPassword.length < 6 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError("Password must be at least 6 characters long and include an uppercase letter, a lowercase letter, and a number.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    const success = changePassword(auth.username, newPassword);
    if (success) {
      setPasswordMessage("Your account password has been updated successfully.");
      setPasswordForm({ newPassword: "", confirmPassword: "" });
      setShowChangePassword(false);
    } else {
      setPasswordError("Failed to update password. Please try again.");
    }
  };

  const handleRemoveSecondaryFromAll = (person) => {
    removeSecondaryCaretakerFromAll(person);
    refresh();
    if (selectedChild) {
      const updatedChild = getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id);
      if (updatedChild) setSelectedChild(updatedChild);
    }
    setMessage("Secondary caretaker removed and archived successfully.");
  };

  const handleRestoreSecondary = (archivedId) => {
    restoreArchivedSecondaryCaretaker(archivedId);
    refresh();
    if (selectedChild) {
      const updatedChild = getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id);
      if (updatedChild) setSelectedChild(updatedChild);
    }
    setMessage("Archived secondary caretaker restored successfully.");
  };

  const handleDeleteArchivedSecondary = (archivedId) => {
    deleteArchivedSecondaryCaretaker(archivedId);
    refresh();
    setMessage("Archived secondary caretaker permanently deleted.");
  };

  const handleAddSecondaryFromProfile = (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!profileSecondaryChildIds || profileSecondaryChildIds.length === 0) {
      setError("Please select at least one authorized child for the secondary caretaker.");
      return;
    }
    if (!secondary.firstName || !secondary.lastName || !secondary.relationship || !secondary.email || !secondary.phone || !secondary.address) {
      setError("Please fill out all required fields (First Name, Last Name, Relationship, Email Address, Phone Number, and Mailing Address).");
      return;
    }
    addSecondaryCaretakerForChildren(profileSecondaryChildIds, secondary);
    refresh();
    setSecondary({ firstName: "", lastName: "", relationship: "", email: "", phone: "", address: "" });
    setShowAddSecondary(false);
    setMessage("Secondary caretaker added successfully.");
  };

  const openEditSecondaryModal = (person) => {
    setEditingSecondary({
      originalEmail: person.email,
      originalFirstName: person.firstName,
      originalLastName: person.lastName,
      firstName: person.firstName || "",
      lastName: person.lastName || "",
      relationship: person.relationship || "",
      email: person.email || "",
      phone: person.phone || "",
      address: person.address || "",
      authorizedChildIds: person.authorizedChildIds
        ? [...person.authorizedChildIds]
        : [person.childId || selectedChild?.id].filter(Boolean),
    });
  };

  const handleSaveSecondaryEdit = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!editingSecondary.authorizedChildIds || editingSecondary.authorizedChildIds.length === 0) {
      setError("Please select at least one child for the secondary caretaker.");
      return;
    }
    if (
      !editingSecondary.firstName ||
      !editingSecondary.lastName ||
      !editingSecondary.relationship ||
      !editingSecondary.email ||
      !editingSecondary.phone ||
      !editingSecondary.address
    ) {
      setError("Please fill out all required fields (First Name, Last Name, Relationship, Email Address, Phone Number, and Mailing Address).");
      return;
    }
    syncSecondaryCaretakerAuthorization(
      { email: editingSecondary.originalEmail, firstName: editingSecondary.originalFirstName, lastName: editingSecondary.originalLastName },
      editingSecondary.authorizedChildIds,
      {
        firstName: editingSecondary.firstName.trim(),
        lastName: editingSecondary.lastName.trim(),
        relationship: editingSecondary.relationship.trim(),
        email: editingSecondary.email.trim(),
        phone: editingSecondary.phone.trim(),
        address: editingSecondary.address.trim(),
      }
    );
    refresh();
    if (selectedChild) {
      const updatedChild = getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id);
      if (updatedChild) setSelectedChild(updatedChild);
    }
    setEditingSecondary(null);
    setMessage("Secondary caretaker profile and child authorizations updated successfully.");
  };

  const selectChild = (child, tab = "child") => {
    setSelectedChild(child);
    setActiveTab(tab);
    setMessage("");
    setError("");
    setPaymentMessage("");
    setPaymentError("");
  };

  const submitAddChild = (event) => {
    event.preventDefault();
    setError("");
    if (!addChild.firstName || !addChild.lastName || !addChild.dob) {
      setError("Please complete the child's first name, last name, and date of birth.");
      return;
    }
    submitChildAddRequest({
      ...addChild,
      primaryFirstName: auth.firstName,
      primaryLastName: auth.lastName,
      primaryEmail: auth.email,
    });
    setMessage("Child admission request submitted. A staff member will review the request.");
    setAddChild({ firstName: "", lastName: "", dob: "", notes: "" });
  };

  const submitRemoveChild = () => {
    if (!selectedChild || !removeReason.trim()) return;
    submitChildRemoveRequest(selectedChild, removeReason);
    setModal(null);
    setRemoveReason("");
    setMessage("Child removal request submitted for staff review.");
  };

  const submitSecondary = (event) => {
    event.preventDefault();
    if (!selectedChild || !secondary.firstName || !secondary.lastName || !secondary.relationship || !secondary.email || !secondary.phone || !secondary.address) {
      setError("Please complete all required secondary caretaker fields (First Name, Last Name, Relationship, Email Address, Phone Number, and Mailing Address).");
      return;
    }
    addSecondaryCaretaker(selectedChild?.id, secondary);
    refresh();
    const updated = getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id);
    setSelectedChild(updated);
    setSecondary({ firstName: "", lastName: "", relationship: "", email: "", phone: "", address: "" });
    setMessage("Secondary caretaker added successfully.");
  };

  const submitPayment = (event) => {
    event.preventDefault();
    setPaymentMessage("");
    setPaymentError("");
    const amount = Number(paymentAmount);
    const digits = card.number.replace(/\D/g, "");

    if (
      !amount ||
      amount <= 0 ||
      !card.name ||
      digits.length !== 16 ||
      !/^\d{2}\/\d{2}$/.test(card.expiration) ||
      card.security.replace(/\D/g, "").length !== 3
    ) {
      setPaymentError("Please enter valid payment and credit card information. The card number must contain 16 digits.");
      return;
    }

    if (paymentId) {
      const payment = getPaymentsForChild(selectedChild?.id).find((p) => p?.id === paymentId);
      if (!payment || amount > Number(payment.balance)) {
        setPaymentError("Payment amount cannot exceed the selected payment balance.");
        return;
      }
      makePayment(paymentId, amount);
    } else {
      createDirectPayment(selectedChild, auth, amount);
    }

    refresh();
    setPaymentMessage("Payment submitted successfully and recorded in Payment History.");
    setPaymentId("");
    setPaymentAmount("");
    setCard({ name: "", number: "", expiration: "", security: "" });
  };

  if (!mounted || !auth) {
    return (
      <main className="min-h-screen bg-slate-50 p-10 text-center text-slate-500">
        Loading...
      </main>
    );
  }

  const attendance = selectedChild?.id ? getAttendanceForChild(selectedChild.id) : [];
  const payments = selectedChild?.id ? getPaymentsForChild(selectedChild.id) : [];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <nav className="bg-red-700 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div>
            <h1 className="font-bold">Smart Children</h1>
            <p className="text-xs text-red-100">Caretaker Portal</p>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setActiveTab("home")}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                activeTab === "home" ? "bg-red-800 text-white" : "hover:bg-red-800"
              }`}
            >
              Home
            </button>
            <button
              onClick={() => {
                setActiveTab("children");
                setSelectedChild(null);
              }}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                activeTab === "children" ? "bg-red-800 text-white" : "hover:bg-red-800"
              }`}
            >
              My Children
            </button>
            <button
              onClick={() => setActiveTab("add-child")}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                activeTab === "add-child" ? "bg-red-800 text-white" : "hover:bg-red-800"
              }`}
            >
              Request Child
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                activeTab === "profile" ? "bg-red-800 text-white" : "hover:bg-red-800"
              }`}
            >
              My Profile
            </button>
            <button
              onClick={() => {
                clearAuth();
                router.push("/login");
              }}
              className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800"
            >
              Log Out
            </button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {message && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        {activeTab === "home" && (
          <>
            <div className="mb-8">
              <p className="text-sm font-semibold text-red-700">Caretaker Portal</p>
              <h2 className="text-3xl font-bold text-slate-900">
                Welcome, {auth.firstName} {auth.lastName}
              </h2>
              <p className="mt-1 text-slate-500">Manage your children and account information as primary caretaker.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              <button
                onClick={() => setActiveTab("children")}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
              >
                <p className="text-sm font-semibold text-slate-500">My Children</p>
                <p className="mt-2 text-3xl font-bold">{children.length}</p>
                <p className="mt-3 text-sm font-semibold text-red-700">Search and view profiles →</p>
              </button>
              <button
                onClick={() => setActiveTab("add-child")}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
              >
                <p className="text-sm font-semibold text-slate-500">New Enrollment</p>
                <p className="mt-2 text-lg font-bold">Request to Add a Child</p>
                <p className="mt-3 text-sm font-semibold text-red-700">Submit a request →</p>
              </button>
              <button
                onClick={() => setActiveTab("profile")}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
              >
                <p className="text-sm font-semibold text-slate-500">My Profile</p>
                <p className="mt-2 text-lg font-bold text-slate-900">{caretakerProfile?.firstName} {caretakerProfile?.lastName}</p>
                <p className="mt-3 text-sm font-semibold text-red-700">View caretaker profile →</p>
              </button>
            </div>
          </>
        )}

        {activeTab === "profile" && (
          <section className="max-w-3xl">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-slate-900">Caretaker Profile</h2>
              <p className="mt-1 text-slate-500">Your account information and contact details on file.</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-2xl font-bold text-red-700">
                    {caretakerProfile?.firstName?.[0]}{caretakerProfile?.lastName?.[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {caretakerProfile?.firstName} {caretakerProfile?.lastName}
                    </h3>
                    <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> Active Primary Caretaker
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowChangePassword(!showChangePassword);
                    setPasswordError("");
                    setPasswordMessage("");
                    setPasswordForm({ newPassword: "", confirmPassword: "" });
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-700"
                >
                  {showChangePassword ? "Cancel Password Change" : "Change Password"}
                </button>
              </div>

              {passwordMessage && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
                  {passwordMessage}
                </div>
              )}

              {showChangePassword && (
                <form onSubmit={handlePasswordChange} className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-6 space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-900">Change Account Password</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Password must be at least 6 characters and contain upper, lower, and number characters.</p>
                  </div>
                  {passwordError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
                      {passwordError}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">New Password *</label>
                      <input
                        type="password"
                        required
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm New Password *</label>
                      <input
                        type="password"
                        required
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button
                      type="submit"
                      className="rounded-xl bg-red-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-800"
                    >
                      Update Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowChangePassword(false)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-400">Full Name</p>
                  <p className="mt-1 font-semibold text-slate-900">{caretakerProfile?.firstName} {caretakerProfile?.lastName}</p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-400">Username</p>
                  <p className="mt-1 font-semibold text-slate-900">{caretakerProfile?.username || auth?.username || "N/A"}</p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-400">Email Address</p>
                  <p className="mt-1 font-semibold text-slate-900">{caretakerProfile?.email || "N/A"}</p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-400">Phone Number</p>
                  <p className="mt-1 font-semibold text-slate-900">{caretakerProfile?.phone || "(555) 234-5678"}</p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4 sm:col-span-2">
                  <p className="text-xs font-semibold uppercase text-slate-400">Home Address</p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {caretakerProfile?.street || "123 Main St"}, {caretakerProfile?.city || "Austin"}, {caretakerProfile?.state || "TX"} {caretakerProfile?.zipCode || "78701"}
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6 flex justify-between items-center text-xs text-slate-400">
                <span>Account Role: Primary Caretaker</span>
                <span>Enrolled Children: {children.length}</span>
              </div>
            </div>

            {/* Additional Authorized Secondary Caretakers Card */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Authorized Secondary Caretakers</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Additional caretakers authorized to drop off or pick up your children.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                    {allSecondaryCaretakers.length} Caretaker{allSecondaryCaretakers.length === 1 ? "" : "s"}
                  </span>
                  {children.length > 0 && (
                    <button
                      onClick={() => {
                        setShowAddSecondary(!showAddSecondary);
                        setError("");
                        setMessage("");
                      }}
                      className="rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-800"
                    >
                      {showAddSecondary ? "Cancel" : "+ Add Caretaker"}
                    </button>
                  )}
                </div>
              </div>

              {/* Add Caretaker Form */}
              {showAddSecondary && (
                <form onSubmit={handleAddSecondaryFromProfile} className="mt-6 rounded-xl border border-red-100 bg-red-50/40 p-6">
                  <h4 className="font-bold text-slate-900">Add New Secondary Caretaker</h4>
                  <p className="mt-0.5 text-xs text-slate-500">Provide details for the authorized pickup/drop-off person.</p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold text-slate-700">Authorized Children (select all that apply) *</label>
                      <div className="flex flex-wrap gap-2.5 rounded-xl border border-slate-300 bg-white p-3">
                        {children.map((c) => {
                          const checked = profileSecondaryChildIds.includes(c.id);
                          return (
                            <label
                              key={c.id}
                              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition ${
                                checked ? "border-red-600 bg-red-50 text-red-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setProfileSecondaryChildIds([...profileSecondaryChildIds, c.id]);
                                  } else {
                                    setProfileSecondaryChildIds(profileSecondaryChildIds.filter((id) => id !== c.id));
                                  }
                                }}
                                className="h-4 w-4 rounded text-red-600 focus:ring-red-500"
                              />
                              <span>{c.firstName} {c.lastName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">First Name *</label>
                      <input
                        placeholder="First Name"
                        required
                        value={secondary.firstName}
                        onChange={(e) => setSecondary({ ...secondary, firstName: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name *</label>
                      <input
                        placeholder="Last Name"
                        required
                        value={secondary.lastName}
                        onChange={(e) => setSecondary({ ...secondary, lastName: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Relationship *</label>
                      <input
                        placeholder="e.g. Grandmother, Aunt, Neighbor"
                        required
                        value={secondary.relationship}
                        onChange={(e) => setSecondary({ ...secondary, relationship: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
                      <input
                        placeholder="Email Address"
                        type="email"
                        required
                        value={secondary.email}
                        onChange={(e) => setSecondary({ ...secondary, email: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Mailing Address *</label>
                      <input
                        placeholder="Street address, City, State, Zip Code"
                        required
                        value={secondary.address}
                        onChange={(e) => setSecondary({ ...secondary, address: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
                      <input
                        placeholder="Phone Number"
                        required
                        value={secondary.phone}
                        onChange={(e) => setSecondary({ ...secondary, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex gap-3">
                    <button
                      type="submit"
                      className="rounded-xl bg-red-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-800"
                    >
                      Save Secondary Caretaker
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddSecondary(false)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* List of Secondary Caretakers */}
              {allSecondaryCaretakers.length > 0 ? (
                <div className="mt-6 space-y-4">
                  {allSecondaryCaretakers.map((person, idx) => (
                    <div
                      key={`${person.email || person.firstName}-${idx}`}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900">
                            {person.firstName} {person.lastName}
                          </p>
                          <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            {person.relationship}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-semibold text-slate-600">Authorized for:</span>
                          {person.authorizedChildren.map((ch) => (
                            <span key={ch.id} className="rounded-md bg-white px-2 py-0.5 font-semibold text-slate-800 border border-slate-200">
                              {ch.name}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span>Email: {person.email || "N/A"}</span>
                          {person.phone && <span>Phone: {person.phone}</span>}
                          {person.address && <span>Address: {person.address}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <button
                          onClick={() => openEditSecondaryModal(person)}
                          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-700"
                        >
                          View & Edit Profile
                        </button>
                        <button
                          onClick={() => setSecondaryToRemove({ person, isFromAll: true })}
                          className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                  No additional authorized caretakers added yet. Click "+ Add Caretaker" above to authorize a secondary caretaker.
                </div>
              )}
            </div>

            {/* Archived Secondary Caretakers Card */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Archived Secondary Caretakers</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Secondary caretakers previously removed from authorization. You can restore their access or permanently delete them.
                  </p>
                </div>
                <div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {archivedSecondaryList.length} Archived
                  </span>
                </div>
              </div>

              {archivedSecondaryList.length > 0 ? (
                <div className="mt-6 space-y-4">
                  {archivedSecondaryList.map((person) => (
                    <div
                      key={person.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900">
                            {person.firstName} {person.lastName}
                          </p>
                          <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                            Archived
                          </span>
                          {person.relationship && (
                            <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                              {person.relationship}
                            </span>
                          )}
                        </div>
                        {person.childName && (
                          <p className="mt-1 text-xs text-slate-500">
                            Previously authorized for: <span className="font-semibold text-slate-700">{person.childName}</span>
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                          {person.email && <span>Email: {person.email}</span>}
                          {person.phone && <span>Phone: {person.phone}</span>}
                          {person.archivedAt && <span>Archived date: {person.archivedAt}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <button
                          onClick={() => handleRestoreSecondary(person.id)}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                        >
                          Restore Authorization
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                  No archived secondary caretakers. Removed secondary caretakers will automatically appear here.
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === "add-child" && (
          <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">Request to Add a Child</h2>
            <p className="mt-1 text-sm text-slate-500">The request will be reviewed and accepted by a staff member.</p>
            <form onSubmit={submitAddChild} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">First Name</label>
                  <input
                    value={addChild.firstName}
                    onChange={(e) => setAddChild({ ...addChild, firstName: e.target.value })}
                    required
                    className="w-full rounded-xl border px-4 py-3"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold">Last Name</label>
                  <input
                    value={addChild.lastName}
                    onChange={(e) => setAddChild({ ...addChild, lastName: e.target.value })}
                    required
                    className="w-full rounded-xl border px-4 py-3"
                  />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Date of Birth</label>
                <input
                  type="date"
                  value={addChild.dob}
                  onChange={(e) => setAddChild({ ...addChild, dob: e.target.value })}
                  required
                  className="w-full rounded-xl border px-4 py-3"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Notes (optional)</label>
                <textarea
                  value={addChild.notes}
                  onChange={(e) => setAddChild({ ...addChild, notes: e.target.value })}
                  rows={4}
                  className="w-full rounded-xl border px-4 py-3"
                  placeholder="Additional enrollment information"
                />
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Primary caretaker: <strong>{auth.firstName} {auth.lastName}</strong>
              </div>
              <button className="rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">
                Submit Child Request
              </button>
            </form>
          </section>
        )}

        {activeTab === "children" && (
          <section>
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-slate-900">My Children</h2>
              <p className="mt-1 text-slate-500">Only children for whom you are the primary caretaker are shown.</p>
            </div>
            <div className="mb-5">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by child's first or last name..."
                className="w-full max-w-xl rounded-xl border border-slate-300 bg-white px-4 py-3"
              />
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredChildren.map((child) => (
                <button
                  key={child.id}
                  onClick={() => selectChild(child)}
                  className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
                >
                  <p className="text-xl font-bold text-slate-900">
                    {child.firstName} {child.lastName}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">DOB: {child.dob}</p>
                  <p className="mt-4 text-sm font-semibold text-red-700">View child profile →</p>
                </button>
              ))}
              {filteredChildren.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">
                  No children found.
                </div>
              )}
            </div>
          </section>
        )}

        {selectedChild && activeTab === "child" && (
          <section>
            <button onClick={() => setActiveTab("children")} className="mb-5 text-sm font-semibold text-red-700">
              ← Back to My Children
            </button>
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-red-700">Child Profile</p>
                  <h2 className="text-3xl font-bold">
                    {selectedChild.firstName} {selectedChild.lastName}
                  </h2>
                  <p className="mt-1 text-slate-500">Date of birth: {selectedChild.dob}</p>
                </div>
                <button
                  onClick={() => setModal("remove")}
                  className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Request Child Removal
                </button>
              </div>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div
                  onClick={() => setActiveTab("profile")}
                  className="cursor-pointer rounded-xl bg-slate-50 p-5 transition hover:bg-slate-100"
                >
                  <p className="text-xs font-semibold uppercase text-slate-400">Primary Caretaker</p>
                  <p className="mt-2 font-bold text-slate-900">{auth.firstName} {auth.lastName}</p>
                  <p className="mt-1 text-xs text-red-700 font-medium">View My Profile →</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-xs font-semibold uppercase text-slate-400">Secondary Caretakers</p>
                  <p className="mt-2 font-bold text-slate-900">{selectedChild.otherCaretakers?.length || 0} associated</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-4">
                <button
                  onClick={() => setActiveTab("secondary")}
                  className="rounded-xl border p-4 text-sm font-semibold hover:bg-slate-50"
                >
                  Manage Caretakers
                </button>
                <button
                  onClick={() => setActiveTab("attendance")}
                  className="rounded-xl border p-4 text-sm font-semibold hover:bg-slate-50"
                >
                  Attendance
                </button>
                <button
                  onClick={() => setActiveTab("payments")}
                  className="rounded-xl border p-4 text-sm font-semibold hover:bg-slate-50"
                >
                  Payment History
                </button>
                <button
                  onClick={() => setActiveTab("make-payment")}
                  className="rounded-xl bg-red-700 p-4 text-sm font-semibold text-white hover:bg-red-800"
                >
                  Make Payment
                </button>
              </div>
            </div>
          </section>
        )}

        {selectedChild && activeTab === "secondary" && (
          <section className="max-w-4xl">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <button onClick={() => setActiveTab("child")} className="mb-2 text-sm font-semibold text-red-700">
                    ← Back to Child Profile
                  </button>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Authorized Caretakers: {selectedChild.firstName} {selectedChild.lastName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Secondary caretakers authorized to drop off or pick up {selectedChild.firstName}. To add a new secondary caretaker, please visit{" "}
                    <button onClick={() => setActiveTab("profile")} className="font-semibold text-red-700 underline">
                      My Profile
                    </button>.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {(selectedChild.otherCaretakers || []).map((person, index) => (
                  <div key={`${person.firstName}-${index}`} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900">{person.firstName} {person.lastName}</p>
                        <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">{person.relationship}</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-600">
                        <span>Email: {person.email || "N/A"}</span>
                        {person.phone && <span>Phone: {person.phone}</span>}
                        {person.address && <span>Address: {person.address}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditSecondaryModal({ ...person, indexInChild: index, childId: selectedChild?.id })}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700"
                      >
                        Edit Profile
                      </button>
                      <button
                        onClick={() => setSecondaryToRemove({ person, childId: selectedChild?.id, index, isFromAll: false })}
                        className="rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                {(!selectedChild.otherCaretakers || selectedChild.otherCaretakers.length === 0) && (
                  <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                    No secondary caretakers are currently authorized for {selectedChild.firstName}. You can add secondary caretakers under{" "}
                    <button onClick={() => setActiveTab("profile")} className="font-semibold text-red-700 underline">
                      My Profile
                    </button>.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {selectedChild && activeTab === "attendance" && (
          <section className="rounded-2xl border bg-white shadow-sm">
            <div className="border-b p-7">
              <button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">
                ← Back to Child Profile
              </button>
              <h2 className="text-2xl font-bold">Attendance Records: {selectedChild.firstName} {selectedChild.lastName}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Time</th>
                    <th className="px-6 py-4">Activity</th>
                    <th className="px-6 py-4">Caretaker</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {attendance.map((r) => (
                    <tr key={r.id}>
                      <td className="px-6 py-4">{r.date}</td>
                      <td className="px-6 py-4">{r.time}</td>
                      <td className="px-6 py-4">{r.action}</td>
                      <td className="px-6 py-4">{r.caretaker}</td>
                    </tr>
                  ))}
                  {attendance.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-10 text-center text-slate-500">
                        No attendance records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {selectedChild && activeTab === "payments" && (
          <section className="rounded-2xl border bg-white shadow-sm">
            <div className="border-b p-7">
              <button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">
                ← Back to Child Profile
              </button>
              <h2 className="text-2xl font-bold">Payment History: {selectedChild.firstName} {selectedChild.lastName}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Due Date</th>
                    <th className="px-6 py-4">Amount Due</th>
                    <th className="px-6 py-4">Paid Date</th>
                    <th className="px-6 py-4">Amount Paid</th>
                    <th className="px-6 py-4">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-6 py-4">{p.dueOn}</td>
                      <td className="px-6 py-4">{money(p.amountDue)}</td>
                      <td className="px-6 py-4">{p.paidOn || "Not paid"}</td>
                      <td className="px-6 py-4">{money(p.amountPaid)}</td>
                      <td className="px-6 py-4 font-semibold">{money(p.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {selectedChild && activeTab === "make-payment" && (
          <section className="max-w-2xl rounded-2xl border bg-white p-7 shadow-sm">
            <button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">
              ← Back to Child Profile
            </button>
            <h2 className="text-2xl font-bold">Make a Payment</h2>
            <p className="mt-1 text-sm text-slate-500">Payments are available only for children for whom you are the primary caretaker.</p>
            {paymentError && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
                {paymentError}
              </div>
            )}
            {paymentMessage && (
              <div className="mt-5 flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
                <span>{paymentMessage}</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("payments")}
                  className="shrink-0 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
                >
                  View Payment History →
                </button>
              </div>
            )}
            <form onSubmit={submitPayment} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">Payment Record</label>
                <select
                  value={paymentId}
                  onChange={(e) => {
                    setPaymentId(e.target.value);
                    const p = payments.find((x) => x.id === e.target.value);
                    setPaymentAmount(p ? p.balance : "");
                  }}
                  className="w-full rounded-xl border px-4 py-3"
                >
                  <option value="">Select an outstanding payment</option>
                  {payments
                    .filter((p) => Number(p.balance) > 0)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.dueOn} — Balance {money(p.balance)}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Amount to Pay</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  required
                  className="w-full rounded-xl border px-4 py-3"
                />
              </div>
              <div className="border-t pt-5">
                <h3 className="font-bold">Credit Card Information</h3>
                <div className="mt-4 space-y-4">
                  <input
                    placeholder="Name on Card"
                    value={card.name}
                    onChange={(e) => setCard({ ...card, name: e.target.value })}
                    required
                    className="w-full rounded-xl border px-4 py-3"
                  />
                  <input
                    placeholder="Card Number"
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "") })}
                    style={{ WebkitTextSecurity: "disc" }}
                    required
                    className="w-full rounded-xl border px-4 py-3 font-mono"
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      placeholder="MM/YY"
                      maxLength={5}
                      value={card.expiration}
                      onChange={(e) => setCard({ ...card, expiration: e.target.value })}
                      required
                      className="rounded-xl border px-4 py-3"
                    />
                    <input
                      placeholder="Security Code"
                      type="password"
                      maxLength={3}
                      inputMode="numeric"
                      value={card.security}
                      onChange={(e) => setCard({ ...card, security: e.target.value.replace(/\D/g, "") })}
                      required
                      className="rounded-xl border px-4 py-3"
                    />
                  </div>
                </div>
              </div>
              <button className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800">
                Submit Payment
              </button>
            </form>
          </section>
        )}
      </div>

      {modal === "remove" && selectedChild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
            <h2 className="text-xl font-bold">Request Child Removal</h2>
            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to request removal of {selectedChild.firstName} {selectedChild.lastName}? The record will be archived after staff approval.
            </p>
            <label className="mt-5 block text-sm font-semibold">Reason</label>
            <textarea
              value={removeReason}
              onChange={(e) => setRemoveReason(e.target.value)}
              rows={4}
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="Reason for removal"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setModal(null)} className="rounded-xl border px-4 py-2 font-semibold">
                Cancel
              </button>
              <button
                onClick={submitRemoveChild}
                disabled={!removeReason.trim()}
                className="rounded-xl bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                Confirm Request
              </button>
            </div>
          </div>
        </div>
      )}

      {secondaryToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
            <div className="flex items-center gap-3 text-red-700">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 font-bold">
                ⚠️
              </div>
              <h2 className="text-xl font-bold text-slate-900">Remove Caretaker</h2>
            </div>
            <p className="mt-4 text-sm text-slate-700 font-medium">
              Are you sure you want to remove{" "}
              <strong className="text-slate-900">{secondaryToRemove.person?.firstName} {secondaryToRemove.person?.lastName}</strong>
              {secondaryToRemove.isFromAll ? "" : ` for ${selectedChild?.firstName || "this child"}`}?
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {secondaryToRemove.isFromAll
                ? "This caretaker will be removed from authorization for all children and archived. You can restore them anytime from your Caretaker Profile."
                : `This caretaker will be removed from authorization for ${selectedChild?.firstName || "this child"}, but will remain authorized for any other assigned children and will not be archived.`}
            </p>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
              <button
                onClick={() => setSecondaryToRemove(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (secondaryToRemove.isFromAll) {
                    handleRemoveSecondaryFromAll(secondaryToRemove.person);
                  } else {
                    removeSecondaryCaretaker(secondaryToRemove.childId, secondaryToRemove.index);
                    refresh();
                    setSelectedChild(getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id) || null);
                    setMessage(`Secondary caretaker removed from ${selectedChild?.firstName || "child"}'s authorized list.`);
                  }
                  setSecondaryToRemove(null);
                }}
                className="rounded-xl bg-red-700 px-5 py-2 text-xs font-semibold text-white hover:bg-red-800"
              >
                Yes, Remove Caretaker
              </button>
            </div>
          </div>
        </div>
      )}

      {editingSecondary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Secondary Caretaker Profile</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Manage authorization and contact details for {editingSecondary.firstName} {editingSecondary.lastName}.
                </p>
              </div>
              <button
                onClick={() => setEditingSecondary(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSecondaryEdit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-slate-700">Authorized Children (select all that apply) *</label>
                  <div className="flex flex-wrap gap-2.5 rounded-xl border border-slate-300 bg-white p-3">
                    {children.map((c) => {
                      const checked = editingSecondary.authorizedChildIds?.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition ${
                            checked ? "border-red-600 bg-red-50 text-red-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = editingSecondary.authorizedChildIds || [];
                              const next = e.target.checked ? [...current, c.id] : current.filter((id) => id !== c.id);
                              setEditingSecondary({ ...editingSecondary, authorizedChildIds: next });
                            }}
                            className="h-4 w-4 rounded text-red-600 focus:ring-red-500"
                          />
                          <span>{c.firstName} {c.lastName}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">First Name *</label>
                  <input
                    required
                    value={editingSecondary.firstName}
                    onChange={(e) => setEditingSecondary({ ...editingSecondary, firstName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name *</label>
                  <input
                    required
                    value={editingSecondary.lastName}
                    onChange={(e) => setEditingSecondary({ ...editingSecondary, lastName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Relationship *</label>
                  <input
                    required
                    value={editingSecondary.relationship}
                    onChange={(e) => setEditingSecondary({ ...editingSecondary, relationship: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    placeholder="e.g. Grandmother, Aunt, Neighbor"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editingSecondary.email}
                    onChange={(e) => setEditingSecondary({ ...editingSecondary, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
                  <input
                    required
                    value={editingSecondary.phone}
                    onChange={(e) => setEditingSecondary({ ...editingSecondary, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Mailing Address *</label>
                  <input
                    required
                    value={editingSecondary.address}
                    onChange={(e) => setEditingSecondary({ ...editingSecondary, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    placeholder="Street address, City, State, Zip Code"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setEditingSecondary(null)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
