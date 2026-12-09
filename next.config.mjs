import createMDX from "@next/mdx";
import { withPayload } from "@payloadcms/next/withPayload";

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "mdx", "ts", "tsx"],
  transpilePackages: ["@animated-color-icons/lucide-react"],
  async redirects() {
    return [{ source: "/home-2", destination: "/", permanent: true }];
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "motion",
      "@hugeicons/react",
      "@hugeicons/core-free-icons",
    ],
  },
  images: {
    unoptimized: true,
  },
};

const withMDX = createMDX({});

export default withPayload(withMDX(nextConfig));
