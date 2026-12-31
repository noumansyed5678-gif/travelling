import TourApp from "@/components/TourApp";
import { paymentsOn, testPayments } from "@/lib/payments";

export default function Page() {
  return <TourApp payOnline={paymentsOn()} payTest={testPayments()} />;
}
