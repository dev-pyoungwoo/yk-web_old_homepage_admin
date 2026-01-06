import { UpdateMenu } from "@/app/api/service/menuApi";

export const updateValidation = (data: UpdateMenu) => {
  if (!data.name) return "메뉴 이름을 입력해주세요.";
  if (!data.urlSlug) return "URL을 입력해주세요.";

  return null;
};
