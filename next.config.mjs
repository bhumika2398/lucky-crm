import { networkInterfaces } from "node:os";

// This computer's network addresses, so `npm run dev` also works on a phone.
const lan = Object.values(networkInterfaces()).flat().filter((n) => n.family === "IPv4" && !n.internal).map((n) => n.address);

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: lan,
  // Short cache so a replaced photo (same file name) shows up quickly.
  images: { minimumCacheTTL: 60 },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
