// src/components/error-screens/ForbiddenError.tsx
"use client";

import ErrorLayout from "../ErrorLayout";
import { clearAuthData } from "@/util/authUtils";

export default function ForbiddenError() {
  return (
    <ErrorLayout
      title="권한이 없습니다"
      actions={[
        {
          label: "로그인으로",
          onClick: () => {
            clearAuthData();
            location.href = "/auth/login";
          },
        },
      ]}
    />
  );
}
