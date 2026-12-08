import { getMyChildRequests } from "../../../../models/children";
import { requireRole } from "../../../../lib/session";
import RequestChildForm from "./RequestChildForm";

export default async function RequestChildPage() {
  const { firstName, lastName, email } = await requireRole("caretaker");
  return <RequestChildForm primary={{ firstName, lastName, email }} requests={await getMyChildRequests()} />;
}
