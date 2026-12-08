import ChildNotFound from "../../../../../components/caretaker/ChildNotFound";
import { getMyOtherCaretakers } from "../../../../../lib/caretakers";
import ChildCaretakers from "./ChildCaretakers";

export default async function ChildCaretakersPage({ params }) {
  const { id } = await params;
  const { children, active } = await getMyOtherCaretakers();
  const child = children.find((c) => String(c.id) === id);
  if (!child) return <ChildNotFound />;
  const caretakers = active.filter((person) => person.authorizedChildIds.includes(child.id));
  return <ChildCaretakers child={child} caretakers={caretakers} childOptions={children} />;
}
