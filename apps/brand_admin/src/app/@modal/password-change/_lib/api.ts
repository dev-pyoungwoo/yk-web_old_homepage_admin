"use server";

export const changePassword = async (
  token: string,
  formData: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
) => {
  if (token === null) {
    throw new Error("토큰이 없습니다.");
  }

  console.log(formData);

  // 임시: 성공 시뮬레이션
  const response = await fetch(
    `${process.env.API_BASE_URL}/admin/v1/auth/password-change`,
    {
      method: "PATCH",
      body: JSON.stringify(formData),
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("비밀번호 변경에 실패했습니다. 다시 시도해주세요.");
  }

  const data = await response.json();

  return { ...data, ok: response.ok };
};
