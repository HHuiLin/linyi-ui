import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 同一目录同时开两个开发服务器时，用 NEXT_DIST_DIR 分开构建目录，避免互相覆盖
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  // 「新」和首页后排按构建日算，服务端和浏览器拿到同一个日期
  env: {
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString().slice(0, 10),
  },
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
