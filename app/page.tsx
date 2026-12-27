import TourApp from "@/components/TourApp";
import { paymentsOn } from "@/lib/payments";

export default function Page() {
  return <TourApp payOnline={paymentsOn()} />;
}
