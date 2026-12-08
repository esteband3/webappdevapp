import { getArchivedUsers } from "../../../models/users";
import UserArchive from "./UserArchive";

export default async function ArchivePage() {
  return <UserArchive archivedUsers={await getArchivedUsers()} />;
}
