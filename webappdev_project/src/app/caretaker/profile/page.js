import { getMyProfile } from "../../../lib/users";
import CaretakerProfile from "./CaretakerProfile";

export default async function CaretakerProfilePage() {
  return <CaretakerProfile profile={await getMyProfile()} />;
}
