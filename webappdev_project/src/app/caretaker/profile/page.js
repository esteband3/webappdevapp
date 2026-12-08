import { getMyOtherCaretakers } from "../../../models/caretakers";
import { getMyProfile } from "../../../models/users";
import CaretakerProfile from "./CaretakerProfile";

export default async function CaretakerProfilePage() {
  const [profile, others] = await Promise.all([getMyProfile(), getMyOtherCaretakers()]);
  return <CaretakerProfile profile={profile} childOptions={others.children} caretakers={others.active} archived={others.archived} />;
}
