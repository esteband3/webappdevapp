import ChildNotFound from "../../../../components/caretaker/ChildNotFound";
import { getMyChild } from "../../../../lib/children";
import { requireRole } from "../../../../lib/session";
import ChildProfile from "./ChildProfile";

export default async function CaretakerChildProfilePage({ params }) {
  const { id } = await params;
  const user = await requireRole("caretaker");
  const child = await getMyChild(id);
  return child ? <ChildProfile child={child} primaryName={user.name} /> : <ChildNotFound />;
}
