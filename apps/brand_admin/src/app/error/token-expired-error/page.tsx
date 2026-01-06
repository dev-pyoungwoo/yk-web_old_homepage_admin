"use client";

import ErrorLayout from "../ErrorLayout";
import { clearAuthData } from "@/util/authUtils";

export default function TokenExpiredError() {
  return (
    <ErrorLayout
      title="토큰 만료"
      description="다시 로그인해주세요."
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
