import { getArchivedUsers } from "../../../lib/users";
import UserArchive from "./UserArchive";

export default async function ArchivePage() {
  return <UserArchive archivedUsers={await getArchivedUsers()} />;
}
