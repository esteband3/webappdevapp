import ChildNotFound from "../../../../../../views/caretaker/ChildNotFound";
import { getMyChild } from "../../../../../../models/children";
import { getMyChildPayments } from "../../../../../../models/payments";
import PaymentForm from "./PaymentForm";

export default async function MakePaymentPage({ params }) {
  const { id } = await params;
  const child = await getMyChild(id);
  if (!child) return <ChildNotFound />;
  return <PaymentForm child={child} payments={await getMyChildPayments(id)} />;
}
