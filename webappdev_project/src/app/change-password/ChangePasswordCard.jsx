"use client";

import { useRouter } from "next/navigation";
import ChangePasswordForm from "../../components/ChangePasswordForm";
import LogoutButton from "../../components/LogoutButton";

export default function ChangePasswordCard({ required, home }) {
  const router = useRouter();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{required ? "Create a New Password" : "Change Password"}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {required
            ? "Your temporary password must be changed before you can continue."
            : "You will be signed out on your other devices."}
        </p>
        <ChangePasswordForm
          onSaved={(destination) => router.push(destination)}
          onCancel={required ? undefined : () => router.push(home)}
        />
        {required && <div className="mt-5"><LogoutButton className="text-sm font-semibold text-slate-500 hover:text-slate-800" /></div>}
      </div>
    </main>
  );
}
