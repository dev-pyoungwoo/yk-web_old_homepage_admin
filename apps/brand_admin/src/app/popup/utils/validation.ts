import { ResponsePopup } from "@/app/api/service/popupApi";

// Popup insert / update Validation
export const validatePopupData = (data: ResponsePopup) => {
  if (!data.status) return "노출 여부를 선택하세요.";
  if (!data.title) return "제목을 입력하세요.";
  return null;
};
