import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // typedRoutes disabled - causes issues with dynamic route arrays
  output: "standalone",
};

export default nextConfig;

