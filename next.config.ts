import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // the first address of the page, already shared in the prototype
  redirects: async () => [
    { source: "/ctf", destination: "/requiem", permanent: false },
  ],
};

export default nextConfig;
