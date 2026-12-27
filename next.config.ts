import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"], // where MyFatoorah returns to when testing locally
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
