import { requireUser } from "../../lib/session";
import ChangePasswordCard from "./ChangePasswordCard";

// ?as=admin, staff or caretaker says which sign-in this is for when a browser holds several.
export default async function ChangePasswordPage({ searchParams }) {
  const user = await requireUser((await searchParams).as);
  return <ChangePasswordCard role={user.role} name={user.username} required={user.mustChangePassword} home={`/${user.role}`} />;
}
