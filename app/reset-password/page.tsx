import type { Metadata } from "next";
import ResetPassword from "@/components/ResetPassword";

export const metadata: Metadata = { title: "New password | ExploreX" };

export default function Page() {
  return <ResetPassword />;
}
