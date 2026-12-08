import { getRequestHistory } from "../../../../models/users";
import RequestHistory from "./RequestHistory";

export default async function RequestHistoryPage() {
  return <RequestHistory history={await getRequestHistory()} />;
}
