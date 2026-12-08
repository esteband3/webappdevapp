import { redirect } from "next/navigation";
import { requireUser } from "../../lib/session";
import { hasPendingRemoval } from "../../models/users";
import RemovalRequestForm from "./RemovalRequestForm";

// ?as=staff or caretaker says which sign-in this is for when a browser holds several.
export default async function RequestRemovalPage({ searchParams }) {
  const user = await requireUser((await searchParams).as);
  if (user.mustChangePassword) redirect(`/change-password?as=${user.role}`);
  if (user.role === "admin") redirect("/admin");
  return <RemovalRequestForm role={user.role} home={`/${user.role}`} pending={await hasPendingRemoval(user.id)} />;
}
