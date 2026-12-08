import ChildNotFound from "../../../../../../components/caretaker/ChildNotFound";
import { getMyChild } from "../../../../../../lib/children";
import { getMyChildPayments } from "../../../../../../lib/payments";
import PaymentForm from "./PaymentForm";

export default async function MakePaymentPage({ params }) {
  const { id } = await params;
  const child = await getMyChild(id);
  if (!child) return <ChildNotFound />;
  return <PaymentForm child={child} payments={await getMyChildPayments(id)} />;
}
