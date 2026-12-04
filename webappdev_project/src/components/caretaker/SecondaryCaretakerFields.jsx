// Inputs shared by the add form, the edit modal and the child request form.
// Leave out `childOptions` to hide the authorized children choices.
// `stacked` gives relationship and email a full row each.
export default function SecondaryCaretakerFields({ form, setForm, childOptions, stacked = false }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {childOptions && (
        <div className="sm:col-span-2">
          <label className="mb-2 block text-xs font-semibold text-slate-700">Authorized Children (select all that apply) *</label>
          <div className="flex flex-wrap gap-2.5 rounded-xl border border-slate-300 bg-white p-3">
            {childOptions.map((c) => {
              const checked = form.authorizedChildIds.includes(c.id);
              return (
                <label
                  key={c.id}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition ${checked ? "border-red-600 bg-red-50 text-red-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...form.authorizedChildIds, c.id]
                        : form.authorizedChildIds.filter((id) => id !== c.id);
                      setForm({ ...form, authorizedChildIds: next });
                    }}
                    className="h-4 w-4 rounded text-red-600 focus:ring-red-500"
                  />
                  <span>{c.firstName} {c.lastName}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">First Name *</label>
        <input
          placeholder="First Name"
          required
          value={form.firstName}
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name *</label>
        <input
          placeholder="Last Name"
          required
          value={form.lastName}
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <div className={stacked ? "sm:col-span-2" : ""}>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Relationship (optional)</label>
        <input
          placeholder="e.g. Grandmother, Aunt, Neighbor"
          value={form.relationship}
          onChange={(e) => setForm({ ...form, relationship: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <div className={stacked ? "sm:col-span-2" : ""}>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
        <input
          placeholder="Email Address (e.g. user@example.com)"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
        <input
          placeholder="Phone Number (e.g. (555) 234-5678)"
          type="tel"
          required
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs font-semibold text-slate-700">Address *</label>
        <input
          placeholder="Street Address (e.g. 123 Main St)"
          required
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value, street: e.target.value })}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
          <input
            placeholder="City (e.g. Austin)"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">State *</label>
          <input
            placeholder="State (e.g. TX)"
            required
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">ZIP Code *</label>
          <input
            placeholder="ZIP Code (e.g. 78701)"
            required
            value={form.zipCode}
            onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
        </div>
      </div>
    </div>
  );
}
