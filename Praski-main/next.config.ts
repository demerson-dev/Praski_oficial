import type { NextConfig } from "next";

// O Tailwind é processado pelo Turbopack (o empacotador do Next)
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
