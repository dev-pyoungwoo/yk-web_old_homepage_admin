export const ERROR = {
  NETWORK_ERROR: "NETWORK_ERROR",
  NON_JSON_RESPONSE: "NON_JSON_RESPONSE",
  TOKEN_EXPIRED: "TOKEN_EXPIRED",
  FORBIDDEN: "FORBIDDEN",
  GENERIC: "GENERIC",
  ALL: "ALL", //혼합용 에러 (네트워크/혼합콘텐츠/인증서/CORS 차단 등)
} as const;

export type ErrorCode = (typeof ERROR)[keyof typeof ERROR];

// 문자열을 ErrorCode로 좁히는 가드
export function isErrorCode(v: unknown): v is ErrorCode {
  return typeof v === "string" && Object.values(ERROR).includes(v as ErrorCode);
}

// GENERIC을 제외한 코드
export type NonGenericCode = Exclude<ErrorCode, "GENERIC">;
export function isNonGenericCode(v: ErrorCode): v is NonGenericCode {
  return v !== ERROR.GENERIC;
}

export type AuthReason =
  | "NO_TOKEN"
  | "INVALID_TOKEN"
  | "TOKEN_EXPIRED"
  | "FORBIDDEN";

export class ApiError<T = unknown> extends Error {
  status: number;
  code?: string;
  payload?: T;
  constructor(
    message: string,
    opts: { status: number; code?: string; payload?: T }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = opts.status;
    this.code = opts.code;
    this.payload = opts.payload;

    // TS/바벨 환경에서 instanceof 안정화
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class AuthError<T = unknown> extends ApiError<T> {
  reason: AuthReason;
  constructor(
    message: string,
    opts: { status: 401 | 403; reason: AuthReason; code?: string; payload?: T }
  ) {
    super(message, {
      status: opts.status,
      code: opts.code,
      payload: opts.payload,
    });
    this.name = "AuthError";
    this.reason = opts.reason;

    // TS/바벨 환경에서 instanceof 안정화
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// 타입 가드
export const isApiError = (e: unknown): e is ApiError =>
  e instanceof ApiError ||
  (typeof e === "object" &&
    !!e &&
    "status" in e &&
    typeof e.status === "number");

export const isAuthError = (e: unknown): e is AuthError =>
  e instanceof AuthError || (isApiError(e) && "reason" in e);
