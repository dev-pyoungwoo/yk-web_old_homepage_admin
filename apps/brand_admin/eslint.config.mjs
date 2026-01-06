import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // 사용자 정의 규칙 추가
  {
    rules: {
      // react-hooks/exhaustive-deps 규칙 끄기
      "react-hooks/exhaustive-deps": "off",
    },
  },
];

export default eslintConfig;
