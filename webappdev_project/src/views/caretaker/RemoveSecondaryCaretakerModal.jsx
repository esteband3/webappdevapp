// Pass `childName` when removing from a single child; omit it when removing from all children.
export default function RemoveSecondaryCaretakerModal({ person, childName, onCancel, onConfirm }) {
  return (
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
          <strong className="text-slate-900">{person.firstName} {person.lastName}</strong>
          {childName ? ` for ${childName}` : ""}?
        </p>
        <p className="mt-2 text-xs text-slate-500">
          {childName
            ? `This caretaker will be removed from authorization for ${childName}, but will remain authorized for any other assigned children and will not be archived.`
            : "This caretaker will be removed from authorization for all children and archived. You can restore them anytime from your Caretaker Profile."}
        </p>
        <div className="mt-6 flex justify-end gap-3 border-t pt-4">
          <button
            onClick={onCancel}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl bg-red-700 px-5 py-2 text-xs font-semibold text-white hover:bg-red-800"
          >
            Yes, Remove Caretaker
          </button>
        </div>
      </div>
    </div>
  );
}
