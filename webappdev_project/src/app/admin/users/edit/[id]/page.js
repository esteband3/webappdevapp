import Link from "next/link";
import AdminNavBar from "../../../../../components/adminNavBar";
import { getActiveUser } from "../../../../../lib/users";
import EditUserForm from "./EditUserForm";

function UserNotFound() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />
      <div className="mx-auto max-w-3xl px-6 py-12 text-center">
        <span className="text-4xl">⚠️</span>
        <h2 className="mt-4 text-2xl font-bold text-slate-900">User Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The requested user profile does not exist or has been removed.
        </p>
        <Link
          href="/admin/users"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white hover:bg-red-800 transition"
        >
          ← Return to User Directory
        </Link>
      </div>
    </main>
  );
}

export default async function EditUserPage({ params }) {
  const { id } = await params;
  const user = await getActiveUser(id);
  return user ? <EditUserForm user={user} /> : <UserNotFound />;
}
