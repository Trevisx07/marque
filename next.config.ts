import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow LAN access to the dev server without cross-origin warnings
  allowedDevOrigins: ["192.168.1.11", "localhost"],
  // Lockfiles in parent folders must not change the project root
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
