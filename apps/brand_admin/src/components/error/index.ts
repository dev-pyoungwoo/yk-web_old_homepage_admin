import type { ComponentType } from "react";

// import NetworkError from "./NetworkError";
// import NonJsonResponseError from "./NonJsonResponseError";
// import TokenExpiredError from "./TokenExpiredError";
// import ForbiddenError from "./ForbiddenError";
// import GenericError from "./GenericError";

import NetworkError from "../../app/error/network-error/page";
import NonJsonResponseError from "../../app/error/non-json-response-error/page";
import TokenExpiredError from "../../app/error/token-expired-error/page";
import ForbiddenError from "../../app/error/forbidden-error/page";
import GenericError from "../../app/error/generic-error/page";
import { ERROR, NonGenericCode } from "@/lib/errors";

// ⭐ 제네릭 스크린(추가 props 없는 컴포넌트들)만 모은 맵
type ScreenNoProps = ComponentType<{}>;

export const ERROR_SCREENS_NO_GENERIC: Record<NonGenericCode, ScreenNoProps> = {
  [ERROR.NETWORK_ERROR]: NetworkError,
  [ERROR.NON_JSON_RESPONSE]: NonJsonResponseError,
  [ERROR.TOKEN_EXPIRED]: TokenExpiredError,
  [ERROR.FORBIDDEN]: ForbiddenError,
  [ERROR.ALL]: ForbiddenError,
};

// GenericError는 별도로 export
export { GenericError };
