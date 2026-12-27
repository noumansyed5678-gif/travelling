import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Log in | EXPLORE X" };

export default function Page() {
  return <LoginForm />;
}
