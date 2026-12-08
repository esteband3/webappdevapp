import { getActiveUsers } from "../../../models/users";
import UserDirectory from "./UserDirectory";

export default async function UsersDirectoryPage() {
  return <UserDirectory users={await getActiveUsers()} />;
}
