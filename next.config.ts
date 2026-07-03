import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Prevent Next from picking the wrong workspace root when another lockfile exists upstream
  outputFileTracingRoot: path.join(__dirname),
  transpilePackages: ["geist", "split-type"],
};

export default nextConfig;
