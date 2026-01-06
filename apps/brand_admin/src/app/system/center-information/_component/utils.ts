import {
  CenterInformationInsertDTO,
  CenterInformationUpdateDTO,
  CenterInformationResponseDTO,
} from "@/app/api/service/centerInformationApi";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";

/**
 * 공통 코드를 Select 옵션 형식으로 변환
 */
export const convertToDataType = (
  item: CommonCodeResultProps
): { id: number; text: string; code: string } => ({
  id: typeof item.id === "number" ? item.id : Number(item.id),
  text: item.name,
  code: item.code,
});

/**
 * 기본 센터 정보 (등록 시 초기값)
 */
export const defaultCenterInfo: CenterInformationInsertDTO = {
  centerName: "",
  description: "",
  domainLink: "",
  status: "ENABLED",
  orderNumber: 0,
  businessCategoryId: undefined,
  meta: "",
};

/**
 * 센터 등록 시 Validation
 */
export const createValidation = (
  data: CenterInformationInsertDTO
): string | null => {
  if (!data.centerName?.trim()) {
    return "센터명을 입력해주세요.";
  }

  if (!data.status) {
    return "사용 여부를 선택해주세요.";
  }

  if (data.domainLink && !isValidUrl(data.domainLink)) {
    return "올바른 URL 형식을 입력해주세요.";
  }

  return null;
};

/**
 * 센터 수정 시 Validation
 */
export const updateValidation = (
  data: CenterInformationUpdateDTO
): string | null => {
  return createValidation(data);
};

/**
 * URL 형식 검증
 */
const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Response DTO를 Update DTO로 변환
 */
export const transformToUpdateDTO = (
  data: CenterInformationResponseDTO
): CenterInformationUpdateDTO => {
  return {
    centerName: data.name,
    description: data.description,
    domainLink: data.domainLink,
    status: data.status,
    orderNumber: data.orderNumber,
    businessCategoryId: data.businessCategoryId,
    meta: data.meta,
  };
};
