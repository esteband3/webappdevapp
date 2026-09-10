import Link from "next/link";
import AdminNavBar from "../../components/adminNavBar";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-white">

      {/* Shared Administrator Navigation */}
      <AdminNavBar />


      {/* Dashboard Content */}
      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Welcome Section */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-slate-800">
            Administrator Dashboard
          </h2>

          <p className="mt-2 text-slate-500">
            Welcome back, Admin!
          </p>
        </div>


        {/* Dashboard Options */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">


        </div>

      </div>

    </main>
  );
}