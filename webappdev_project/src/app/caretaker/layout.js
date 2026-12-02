import CaretakerGuard from "../../components/CaretakerGuard";
import CaretakerNavBar from "../../components/caretakerNavBar";

export default function CaretakerLayout({ children }) {
  return (
    <CaretakerGuard>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <CaretakerNavBar />
        {children}
      </div>
    </CaretakerGuard>
  );
}
