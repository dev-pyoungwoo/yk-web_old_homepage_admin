"use client";

import ErrorLayout from "../ErrorLayout";
import { clearAuthData } from "@/util/authUtils";

export default function GenericError() {
  return (
    <ErrorLayout
      title="문제가 발생했어요"
      actions={[
        {
          label: "로그인으로",
          onClick: () => {
            clearAuthData();
            location.href = "/";
          },
        },
      ]}
    />
  );
}
