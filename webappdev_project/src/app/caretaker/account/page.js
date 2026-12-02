import { redirect } from "next/navigation";

// Old account URL; the account now lives on the profile page.
export default function CaretakerAccountPage() {
  redirect("/caretaker/profile");
}
