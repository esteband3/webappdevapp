import { getPendingRequests } from "../../../models/users";
import PendingRequests from "./PendingRequests";

export default async function PendingRequestsPage() {
  return <PendingRequests requests={await getPendingRequests()} />;
}
