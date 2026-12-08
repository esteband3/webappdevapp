import { getChildRequestQueue } from "../../../lib/children";
import ChildRequests from "./ChildRequests";

export default async function ChildRequestsPage() {
  return <ChildRequests requests={await getChildRequestQueue()} />;
}
