import type { NextConfig } from "next";
import path from "path";

const compiler: { removeConsole?: { exclude: string[] } } = {};
if (process.env.NODE_ENV === "production") {
  compiler.removeConsole = { exclude: ["error", "warn"] };
}

const nextConfig: NextConfig = {
  compiler,
  webpack: (config) => {
    // 기존 webpack 설정 확장
    config.resolve.alias = {
      ...config.resolve.alias,
      "@common": path.resolve(__dirname, "styles/common"), // Alias 등록
    };

    return config;
  },

  /* TODO ts 임시 제거 -> 활성화 필요 */
  typescript: {
    // 타입 오류를 무시하고 빌드 진행
    ignoreBuildErrors: true,
  },

  /* TODO lint 임시 제거 -> 활성화 필요 */
  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    domains: [
      "localhost",
      "admin.yklawfirm.co.kr",
      "api.yklawfirm.co.kr",
      "dev-api.yklawfirm.co.kr",
      "3.38.49.168",
      "yklawfirm.co.kr",
    ],
  },
};

export default nextConfig;
