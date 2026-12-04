import { getActiveUsers } from "../../../lib/users";
import UserDirectory from "./UserDirectory";

export default async function UsersDirectoryPage() {
  return <UserDirectory users={await getActiveUsers()} />;
}
