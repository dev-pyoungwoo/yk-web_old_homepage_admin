"use server";
import { cookies } from "next/headers";

type FormState = { error?: string; success?: boolean; password?: string };

// 서버에서 계정 생성 처리 함수
export async function createAccount(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const email = formData.get("email") as string;
  const name = formData.get("name") as string;
  const role = formData.get("role") as string;

  // 서버 컴포넌트/서버 액션에서는 직접 getAccessToken() 사용 시 항상 undefined 입니다.
  // 대신 next/headers의 cookies()를 사용해 서버에서 직접 쿠키 값("access_token")을 읽어올 수 있습니다.

  const token = (await cookies()).get("access_token")?.value;

  // 간단한 유효성 검사 예시
  if (!email || !name || !role) {
    return { error: "모든 필드를 입력해주세요." };
  }

  try {
    // 스웨거와 동일하게 쿼리 파라미터로 데이터 전송
    const params = new URLSearchParams();
    params.append("email", email);
    params.append("name", name);
    params.append("role", role);

    const url =
      process.env.API_BASE_URL + "/system/v1/account?" + params.toString();

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      return {
        error: data.details.join("\n") || `계정 생성 실패 (${res.status})`,
      };
    }

    return { success: true, password: data.data };
  } catch (error) {
    return {
      error: `서버 오류가 발생했습니다: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

export async function resetAccount(email: string) {
  const token = (await cookies()).get("access_token")?.value;
  const res = await fetch(
    `${process.env.API_BASE_URL}/system/v1/account/reset/${email}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  const data = await res.json();
  if (!res.ok) {
    return {
      error: data.details.join("\n") || `계정 삭제 실패 (${res.status})`,
    };
  }
  return { success: true, data: data.data };
}
