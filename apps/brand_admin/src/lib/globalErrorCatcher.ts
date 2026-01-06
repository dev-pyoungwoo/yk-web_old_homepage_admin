import { ApiError, ERROR, ErrorCode } from "@/lib/errors";

function mapHttpToErrorCode(
  status: number,
  contentType?: string | null
): ErrorCode {
  if (status === 401) return ERROR.TOKEN_EXPIRED; // 또는 서버 메시지/코드로 구분
  if (status === 403) return ERROR.FORBIDDEN;
  if (status >= 500) return ERROR.GENERIC;
  if (!contentType?.includes("application/json"))
    return ERROR.NON_JSON_RESPONSE;
  return ERROR.GENERIC;
}

export async function safeFetch(input: RequestInfo | URL, init?: RequestInit) {
  try {
    const res = await fetch(input, init);

    const ct = res.headers.get("content-type");

    // HTTP 에러를 표준 코드로 치환
    if (!res.ok) {
      const code = mapHttpToErrorCode(res.status, ct);
      throw new ApiError(code, { status: res.status });
    }

    // JSON이 아닌데 json() 시도하면 실패 → 미리 차단
    if (!ct?.includes("application/json")) {
      throw new ApiError(ERROR.NON_JSON_RESPONSE, { status: res.status });
    }

    // 여기까지 오면 정상
    return res;
  } catch (e) {
    // 네트워크 계열
    if (e instanceof ApiError) throw e;
    // fetch 자체 실패, 타임아웃, CORS 등 혼합용 에러
    throw new ApiError(ERROR.ALL, {
      code: ERROR.ALL,
      status: 0,
    });
  }
}
