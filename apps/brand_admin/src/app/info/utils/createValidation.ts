import { CreateWebsiteInformation } from "@/app/api/service/websiteinformationApi";
import { validatePhoneNumber } from "@/app/info/utils/util";

export const createValidation = (data: CreateWebsiteInformation) => {
  if (!data.title) return "제목을 입력하세요.";
  if (!data.mainPhone && !validatePhoneNumber(data.mainPhone))
    return "유효한 전화번호를 입력하세요";
  return null;
};
