"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { isApiError, isAuthError } from "@/lib/errors";

export default function GlobalErrorCatcher() {
  const router = useRouter();
  const pathname = usePathname();
  const processingRef = React.useRef(false);

  React.useEffect(() => {
    const handle = (err: unknown) => {
      // 중복 방지(개발모드/StrictMode에서 2회 발생 가능)
      if (processingRef.current) return;
      processingRef.current = true;
      setTimeout(() => (processingRef.current = false), 300);

      // 1) AuthError → 로그인으로
      if (isAuthError(err)) {
        if (pathname?.startsWith("/auth/login")) return; // 로그인 페이지에선 무시
        router.push("/error/token-expired");
      }

      // 2) 네트워크/CORS 등
      if (isApiError(err) && err.status === 0) {
        router.push("/error/network-error");
      }

      // 3) 기타 에러는 콘솔로만 (ErrorBoundary에 맡기거나, 페이지별 핸들링)
      // console.error("[GlobalError] unhandled:", err);
    };

    const onUnhandledRejection = (ev: PromiseRejectionEvent) => {
      // fetch CORS 같은 미처리 Promise 거절
      // ev.preventDefault();
      handle(ev.reason);
    };

    const onWindowError = (ev: ErrorEvent) => {
      // 런타임 에러 / 리소스 로딩 에러
      handle(ev.error ?? new Error(ev.message));
    };

    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("error", onWindowError);

    return () => {
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("error", onWindowError);
    };
  }, [router, pathname]);

  return null;
}
