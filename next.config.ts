import type { NextConfig } from "next";

const config: NextConfig = {
  images: { formats: ["image/avif", "image/webp"], qualities: [70, 75] },
  turbopack: { root: import.meta.dirname },
};

export default config;
