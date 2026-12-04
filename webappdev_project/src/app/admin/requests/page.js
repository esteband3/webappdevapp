import { getPendingRequests } from "../../../lib/users";
import PendingRequests from "./PendingRequests";

export default async function PendingRequestsPage() {
  return <PendingRequests requests={await getPendingRequests()} />;
}
