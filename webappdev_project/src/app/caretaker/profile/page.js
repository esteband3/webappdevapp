import { getMyOtherCaretakers } from "../../../lib/caretakers";
import { getMyProfile } from "../../../lib/users";
import CaretakerProfile from "./CaretakerProfile";

export default async function CaretakerProfilePage() {
  const [profile, others] = await Promise.all([getMyProfile(), getMyOtherCaretakers()]);
  return <CaretakerProfile profile={profile} childOptions={others.children} caretakers={others.active} archived={others.archived} />;
}
