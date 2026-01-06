// src/components/error-screens/NonJsonResponseError.tsx
"use client";

import ErrorLayout from "../ErrorLayout";

export default function NonJsonResponseError() {
  return (
    <ErrorLayout
      title="데이터 파싱 에러"
      description="문제가 지속되면 관리자에게 문의해주세요."
      actions={[
        // { label: "이전으로", onClick: () => router.back() },
        { label: "메인으로", onClick: () => (location.href = "/") },
      ]}
    />
  );
}
