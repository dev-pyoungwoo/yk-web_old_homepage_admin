import { ResultBanner } from "@/app/api/service/bannerApi";

export const validationBanner = (data: ResultBanner) => {
  if (!data.status) return "노출 여부를 선택하세요.";
  if (!data.title) return "제목을 입력하세요.";
  return null;
};
