import { redirect } from "next/navigation";
import { requireUser } from "../../lib/session";
import { hasPendingRemoval } from "../../models/users";
import RemovalRequestForm from "./RemovalRequestForm";

export default async function RequestRemovalPage() {
  const user = await requireUser();
  if (user.mustChangePassword) redirect("/change-password");
  if (user.role === "admin") redirect("/admin");
  return <RemovalRequestForm home={`/${user.role}`} pending={await hasPendingRemoval(user.id)} />;
}
