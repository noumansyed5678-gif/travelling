import type { Metadata } from "next";
import Account from "@/components/Account";
import { paymentsOn } from "@/lib/payments";

export const metadata: Metadata = { title: "Your bookings | EXPLORE X" };

export default function Page() {
  return <Account payOnline={paymentsOn()} />;
}
