import { requireUser } from "../../lib/session";
import ChangePasswordCard from "./ChangePasswordCard";

export default async function ChangePasswordPage() {
  const user = await requireUser();
  return <ChangePasswordCard required={user.mustChangePassword} home={`/${user.role}`} />;
}
