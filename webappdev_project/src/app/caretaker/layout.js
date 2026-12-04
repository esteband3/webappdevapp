import ClientSession from "../../components/ClientSession";
import CaretakerNavBar from "../../components/caretakerNavBar";
import { requireRole } from "../../lib/session";

export default async function CaretakerLayout({ children }) {
  const user = await requireRole("caretaker");
  return (
    <ClientSession user={user}>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <CaretakerNavBar />
        {children}
      </div>
    </ClientSession>
  );
}
