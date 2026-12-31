import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EXPLORE X Weekend Escape",
  description: "A two-day weekend tour in Saudi Arabia for adults and teens.",
};

// Sets the theme before the page is drawn, so it never flashes the wrong colours.
const THEME_SCRIPT = `(function(){
var root=document.documentElement,dark=matchMedia("(prefers-color-scheme: dark)");
function apply(){var t;try{t=localStorage.getItem("theme")}catch(e){}
root.dataset.theme=t==="dark"||t==="light"?t:dark.matches?"dark":"light"}
apply();dark.addEventListener("change",apply)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  );
}
