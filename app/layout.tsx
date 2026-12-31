import type { Metadata } from "next";
import { Bricolage_Grotesque, Cairo, Inter } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });
// Only downloaded when a page shows Arabic letters. English words keep the fonts above.
const arabic = Cairo({ variable: "--font-arabic", subsets: ["arabic"], preload: false, adjustFontFallback: false });

export const metadata: Metadata = {
  title: "EXPLORE X Weekend Escape",
  description: "A two-day weekend tour in Saudi Arabia for adults and teens.",
};

// The page is built in English. For Arabic visitors this sets the direction and, for a moment at most,
// hides the English text until the Arabic is in place (LanguageButton shows it).
const LANGUAGE_SCRIPT = `(function(){
var root=document.documentElement,l;try{l=localStorage.getItem("lang")}catch(e){}
if(l!=="ar"&&l!=="en")l=/^ar\\b/i.test(navigator.language)?"ar":"en";
if(l==="ar"){root.lang="ar";root.dir="rtl";root.dataset.wait="";setTimeout(function(){delete root.dataset.wait},3000)}})()`;

// Sets the theme before the page is drawn, so it never flashes the wrong colours.
const THEME_SCRIPT = `(function(){
var root=document.documentElement,dark=matchMedia("(prefers-color-scheme: dark)");
function apply(){var t;try{t=localStorage.getItem("theme")}catch(e){}
root.dataset.theme=t==="dark"||t==="light"?t:dark.matches?"dark":"light"}
apply();dark.addEventListener("change",apply)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${display.variable} ${body.variable} ${arabic.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + LANGUAGE_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  );
}
