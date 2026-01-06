// Token storage and management utilities

// Constants

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const ACCESS_TOKEN_EXPIRY_KEY = "access_token_expiry";
const USER_DATA_KEY = "user_data";

// Types
type TokenData = {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
};

export type UserData = {
  id: number;
  email: string;
  name: string;
  role: string;
};

// Store authentication data
export const storeAuthData = (
  tokenData: TokenData,
  userData: UserData
): void => {
  if (typeof window === "undefined") return; // Check if running on client-side

  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokenData.accessToken);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, tokenData.refreshToken);
  sessionStorage.setItem(ACCESS_TOKEN_EXPIRY_KEY, tokenData.expiresIn);

  // Store user data
  sessionStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
};

// Get access token
export const getAccessToken = (): string | null | undefined => {
  if (typeof window === "undefined") return null;
  return (
    sessionStorage.getItem(ACCESS_TOKEN_KEY) ||
    document.cookie
      .split("; ")
      .find((row) => row.startsWith("access_token="))
      ?.split("=")[1]
  );
};

// Get refresh token
export const getRefreshToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
};

// Get user data
export const getUserData = (): UserData | null => {
  if (typeof window === "undefined") return null;

  const userData =
    sessionStorage.getItem(USER_DATA_KEY) ||
    document.cookie
      .split("; ")
      .find((row) => row.startsWith("user_data="))
      ?.split("=")[1];
  if (!userData) return null;

  try {
    return JSON.parse(userData) as UserData;
  } catch (error) {
    console.error("Error parsing user data:", error);
    // 오류 발생 시 sessionStorage에서 해당 항목 제거 (선택적)
    sessionStorage.removeItem(USER_DATA_KEY);
    return null;
  }
};

// Check if token is expired
export const isTokenExpired = (): boolean => {
  if (typeof window === "undefined") return true;

  const expiryTime = new Date(
    sessionStorage.getItem(ACCESS_TOKEN_EXPIRY_KEY) ||
      document.cookie
        .split("; ")
        .find((row) => row.startsWith("access_token_expiry="))
        ?.split("=")[1] ||
      ""
  );

  return Date.now() > expiryTime.getTime();
};

/* 토큰 시간 리셋 */
// export const resetTokenExpiryOneHour = () => {
//   const oneHourLater = Date.now() + 3 * 60 * 60 * 1000; // 3시간 후 (ms 단위)
//   sessionStorage.setItem(TOKEN_EXPIRY_KEY, oneHourLater.toString());
// };

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getAccessToken() && !!getUserData();
};

// 권한 체크
export const isAdmin = () => {
  const accessRoleType = ["ADMIN", "MANAGER", "SUPER_ADMIN"];

  const user = getUserData();
  if (user) {
    return accessRoleType.includes(user.role);
  }
  return false;
};

// Clear authentication data (logout)
export const clearAuthData = (): void => {
  if (typeof window === "undefined") return;

  document.cookie = "access_token=; path=/; max-age=0;";
  document.cookie = "user_data=; path=/; max-age=0;";
  document.cookie = "access_token_expiry=; path=/; max-age=0;";

  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(ACCESS_TOKEN_EXPIRY_KEY);
  sessionStorage.removeItem(USER_DATA_KEY);
};

// 토큰 리프레시 함수
// export const refreshAuthToken = async (): Promise<boolean> => {
//   try {
//     // 세션스토리지에서 리프레시 토큰 가져오기
//     const refreshToken = getRefreshToken();
//
//     // 리프레시 토큰이 없으면 실패
//     if (!refreshToken) {
//       return false;
//     }
//
//     // 백엔드 리프레시 엔드포인트 호출
//     // refreshToken을 요청 본문에 포함
//     const response = (await apiFetch<AuthResponse>("/auth/refresh-token", {
//       method: "POST",
//       body: JSON.stringify({ refreshToken }),
//       credentials: "include", // 쿠키 포함 설정
//     })) as AuthResponse;
//
//     const {
//       accessToken,
//       refreshToken: newRefreshToken,
//       expiresIn,
//       user,
//     } = response;
//
//     // 새 토큰 저장
//     storeAuthData(
//       {
//         accessToken,
//         refreshToken: newRefreshToken,
//         expiresIn,
//       },
//       user
//     );
//
//     return true;
//   } catch (error) {
//     console.error("토큰 갱신 실패:", error);
//     clearAuthData(); // 인증 데이터 삭제
//     return false;
//   }
// };
