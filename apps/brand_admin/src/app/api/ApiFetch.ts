import { ServiceResponse } from "@/app/api/types";
import { getAccessToken, storeAuthData } from "@/util/authUtils";
import { safeFetch } from "@/lib/globalErrorCatcher";

const getUrl = (context: string) => {
  const rootUrl =
    (typeof window === "undefined"
      ? process.env.API_BASE_URL_V1
      : process.env.NEXT_PUBLIC_API_BASE_URL_V1) ?? "";

  return rootUrl + (context.startsWith("/") ? context : "/" + context);
};

//TODO 리프레시 인증 확인 추후 수정
// Function to handle token refresh
// const handleTokenRefresh = async () => {
//   const refreshTokenValue = getRefreshToken();
//
//   if (!refreshTokenValue) {
//     // No refresh token available, redirect to login
//     window.location.href = "/auth/login";
//     return null;
//   }
//
//   try {
//     const refreshResponse = await refreshTokenApi({
//       refreshToken: refreshTokenValue,
//     });
//
//     // Store the new tokens
//     storeAuthData(
//       {
//         accessToken: refreshResponse.accessToken,
//         refreshToken: refreshResponse.refreshToken,
//         expiresIn: refreshResponse.expiresIn,
//       },
//       refreshResponse.user
//     );
//
//     return refreshResponse.accessToken;
//   } catch (error) {
//     // Refresh token is invalid or expired, redirect to login
//     clearAuthData();
//     window.location.href = "/auth/login";
//     return null;
//   }
// };

// export const apiFetch = async <T>(
//   context: string,
//   option?: RequestInit
// ): Promise<unknown> => {
//   const headers: Record<string, string> = {
//     ...(option?.headers as Record<string, string>), // 사용자 정의 헤더 우선
//   };
//
//   // body가 FormData가 아닌 경우에만 기본 Content-Type 설정
//   if (!option?.body || !(option.body instanceof FormData)) {
//     headers["Content-Type"] = "application/json";
//   }
//
//   // auth 관련 엔드포인트가 아닐 경우에만 토큰 추가
//   if (!context.startsWith("/auth/") && typeof window !== "undefined") {
//     const token = getAccessToken();
//     if (token) {
//       headers["Authorization"] = `Bearer ${token}`;
//     }
//   }
//
//   //TODO 인증 확인 추후 수정
//   // Add authorization header if we have a token and not on auth endpoints
//   if (!context.startsWith("/auth/") && typeof window !== "undefined") {
//     // Check if token is expired and refresh if needed
//     if (isTokenExpired()) {
//       alert("토큰이 만료 되었습니다. \n 다시 로그인 해주세요");
//       location.href = "/auth/login";
//       //TODO 나중에 리프레시 토큰으로 access 토큰 재 발급 받아야함
//       // const newToken = await handleTokenRefresh();
//       // if (newToken) {
//       //   headers["Authorization"] = `Bearer ${newToken}`;
//       // }
//     } else {
//       const token = getAccessToken();
//       if (token) {
//         headers["Authorization"] = `Bearer ${token}`;
//       }
//     }
//   }
//
//   console.log(
//     `Call API METHOD: ${option?.method || "GET"}, URL : ${getUrl(context)}`
//   );
//
//   const response =
//     (await fetch(getUrl(context), {
//       method: option?.method || "GET",
//       headers,
//       ...option,
//     })) || {};
//
//   if (!response.ok) {
//     //TODO 인증 확인 추후 수정
//     // Handle 401 Unauthorized - Token might be invalid
//     // if (response.status === 401 && !context.startsWith("/auth/")) {
//     //   // Try to refresh the token
//     //   const newToken = await handleTokenRefresh();
//     //
//     //   if (newToken) {
//     //     // Retry the request with the new token
//     //     headers["Authorization"] = `Bearer ${newToken}`;
//     //
//     //     const retryResponse = await fetch(getUrl(context), {
//     //       method: option?.method || "GET",
//     //       headers,
//     //       ...option,
//     //     });
//     //
//     //     if (retryResponse.ok) {
//     //       return (await retryResponse.json()) as ServiceResponse<T>;
//     //     }
//     //   }
//     // }
//
//     const responseError = (await response.json()) as ServiceResponseError;
//     throw new Error(
//       `HTTP error! status: ${response.status}, code: ${responseError.errorCode}, message: ${responseError.message}, details: ${responseError.details}`
//     );
//   }
//
//   return (await response.json()) as ServiceResponse<T>;
// };

export const apiFetch = async <T>(
  context: string,
  option?: RequestInit
): Promise<unknown> => {
  const headers: Record<string, string> = {
    ...(option?.headers as Record<string, string>), // 사용자 정의 헤더 우선
  };

  // body가 FormData가 아닌 경우에만 기본 Content-Type 설정
  if (!option?.body || !(option.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // auth 관련 엔드포인트가 아닐 경우에만 토큰 추가
  if (!context.startsWith("/auth/")) {
    const token =
      typeof window !== "undefined"
        ? getAccessToken()
        : (await (await import("next/headers")).cookies()).get("access_token")
            ?.value;

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  console.log(
    `Call API METHOD: ${option?.method || "GET"}, URL : ${getUrl(context)}`
  );

  const response = await safeFetch(getUrl(context), {
    method: option?.method || "GET",
    headers,
    cache: "no-cache",
    ...option,
  });

  const data = await response.json();

  if (data.accessToken) {
    document.cookie = `access_token=${data.accessToken}; path=/; max-age=18000`;
    document.cookie = `user_data=${JSON.stringify(data.user)}; path=/; max-age=18000`;
    document.cookie = `access_token_expiry=${data.expiresIn}; path=/; max-age=18000`;
    storeAuthData(data, data.user);
  }

  return data as ServiceResponse<T>;
};

/* bodyParser 비활성화 */
export const config = {
  api: {
    bodyParser: false,
  },
};
