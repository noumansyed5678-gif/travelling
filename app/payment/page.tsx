import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResult from "@/components/PaymentResult";

export const metadata: Metadata = { title: "Payment | EXPLORE X" };

export default function Page() {
  return <Suspense><PaymentResult /></Suspense>;
}
