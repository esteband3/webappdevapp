import StaffGuard from "../../components/StaffGuard";
import StaffNavBar from "../../components/staffNavBar";
export default function StaffLayout({ children }) { return <StaffGuard><div className="min-h-screen bg-slate-50 text-slate-800"><StaffNavBar />{children}</div></StaffGuard>; }
