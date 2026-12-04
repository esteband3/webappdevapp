import ClientSession from "../../components/ClientSession";
import StaffNavBar from "../../components/staffNavBar";
import { requireRole } from "../../lib/session";

export default async function StaffLayout({ children }) {
  const user = await requireRole("staff");
  return (
    <ClientSession user={user}>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <StaffNavBar />
        {children}
      </div>
    </ClientSession>
  );
}
