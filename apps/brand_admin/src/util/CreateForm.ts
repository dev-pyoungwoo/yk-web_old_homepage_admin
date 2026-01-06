/**
 * 객체의 모든 키-값 쌍을 FormData로 변환합니다.
 * @param data 변환할 객체 데이터
 * @returns FormData 객체
 */
export const createFormData = (data: Record<string, unknown>): FormData => {
  console.log("서버 요청 데이터:", data);
  const formData = new FormData();

  // 객체의 모든 키-값 쌍을 반복 처리
  Object.entries(data).forEach(([key, value]) => {
    // 값이 null이나 undefined인 경우 건너뛰기(선택사항)
    if (value === null || value === undefined) {
      return;
    }

    // 파일 처리
    if (value instanceof FileList) {
      // 여러 파일인 경우
      for (let i = 0; i < value.length; i++) {
        formData.append(key, value[i]);
      }
    } else if (value instanceof File) {
      // 단일 파일인 경우
      formData.append(key, value);
    }
    // 배열 처리
    else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === "object" && item !== null) {
          // 객체 배열의 경우 JSON으로 직렬화하거나 중첩 키 사용
          Object.entries(item).forEach(([subKey, subValue]) => {
            formData.append(`${key}[${index}][${subKey}]`, String(subValue));
          });
        } else {
          // 단순 값 배열의 경우 단일 이름으로 여러 값 추가
          value.forEach((item) => {
            formData.append(key, String(item));
          });

          // formData.append(`${key}[${index}]`, String(item));
        }
      });
    }
    // 객체 처리
    else if (typeof value === "object" && value !== null) {
      Object.entries(value).forEach(([subKey, subValue]) => {
        formData.append(`${key}[${subKey}]`, String(subValue));
      });
    }
    // 기본 값 처리 (문자열, 숫자, 불리언 등)
    else {
      formData.append(key, String(value));
    }
  });

  return formData;
};

// 사용 예시
// export const submitToServer = async (data) => {
//   const formData = createFormData(data);
//
//   // 확인용 (디버깅 용도)
//   for (const [key, value] of formData.entries()) {
//     console.log(`${key}: ${value}`);
//   }
//
//   try {
//     const response = await fetch("https://api.example.com/submit", {
//       method: "POST",
//       body: formData,
//     });
//
//     return await response.json();
//   } catch (error) {
//     console.error("서버 요청 실패:", error);
//     throw error;
//   }
// };
