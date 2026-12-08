import CaretakerNavBar from "../../components/caretakerNavBar";
import { requireRole } from "../../lib/session";

export default async function CaretakerLayout({ children }) {
  const user = await requireRole("caretaker");
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <CaretakerNavBar userName={user.name} />
      {children}
    </div>
  );
}
