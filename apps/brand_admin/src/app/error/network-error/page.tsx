"use client";

import ErrorLayout from "../ErrorLayout";
import { clearAuthData } from "@/util/authUtils";

export default function NetworkError() {
  return (
    <ErrorLayout
      title="네트워크 에러"
      description="잠시 후 다시 시도해주세요."
      actions={[
        {
          label: "메인으로",
          onClick: () => {
            clearAuthData();
            location.href = "/";
          },
        },
      ]}
    />
  );
}
