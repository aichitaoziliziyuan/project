import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 云端部署构建时启用 standalone 输出；本地开发/运行不受影响
  ...(process.env.BUILD_STANDALONE === "1" ? { output: "standalone" as const } : {}),
};

export default nextConfig;
