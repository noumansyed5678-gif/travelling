import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Which addresses the browser may load from or talk to. Pages are made in advance, so scripts can't carry a
// one-time code. That is why 'unsafe-inline' is needed: node_modules/next/dist/docs/app/guides/content-security-policy.md
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  `connect-src 'self' ${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}`.trim(), // login and the account page
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'", // no other site can show this one inside a frame
].join("; ");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"], // where MyFatoorah returns to when testing locally
  cacheComponents: true,
  partialPrefetching: true,
  headers: () => [{
    source: "/:path*",
    headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Frame-Options", value: "DENY" }, // the same for older browsers
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }],
};

export default nextConfig;
