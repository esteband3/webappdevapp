import ClientSession from "../../components/ClientSession";
import { requireRole } from "../../lib/session";

export default async function AdminLayout({ children }) {
  const user = await requireRole("admin");
  return <ClientSession user={user}>{children}</ClientSession>;
}
