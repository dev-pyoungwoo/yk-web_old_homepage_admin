"use client";

import React from "react";
import {
  ApiError,
  AuthError,
  isApiError,
  isAuthError,
  ERROR,
  isErrorCode,
  isNonGenericCode,
} from "@/lib/errors";
import {
  ERROR_SCREENS_NO_GENERIC,
  GenericError,
} from "@/components/error/index";

type State = {
  hasError: boolean;
  error?: Error;
  httpStatus?: number; // ← ApiError.status 저장
  authReason?: string; // ← AuthError.reason 저장
};

export default class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    const next: State = { hasError: true, error };

    // ApiError면 status를 저장
    if (error instanceof ApiError) {
      next.httpStatus = error.status;
    }

    // (안정: 번들/경로 섞임 대비)
    else if (isApiError(error)) {
      next.httpStatus = error.status;
    }

    // AuthError면 reason도 저장
    if (error instanceof AuthError) {
      next.authReason = error.reason;
    } else if (isAuthError(error)) {
      next.authReason = error.reason;
    }

    return next;
  }

  // componentDidCatch(error: Error, info: React.ErrorInfo) {
  //   console.error("ErrorBoundary caught:", error, info);
  // }

  render() {
    if (!this.state.hasError) return this.props.children;

    const raw = this.state.error?.message ?? ERROR.GENERIC;

    // 1) message가 ErrorCode가 아니면 무조건 Generic
    if (!isErrorCode(raw)) {
      return <GenericError />;
    }

    // 2) GENERIC이면 generic-error (onRetry 필요)
    if (raw === ERROR.GENERIC) {
      return <GenericError />;
    }

    // 3) 나머지는 props 없는 스크린으로 안전하게 매핑
    if (isNonGenericCode(raw)) {
      const Screen = ERROR_SCREENS_NO_GENERIC[raw]; // ✅ TS 만족
      return <Screen />;
    }

    // (이론상 도달 불가지만 안전망)
    return <GenericError />;
  }
}
