import {
  ResponseWebsiteInformation,
  UpdateWebsiteInformation,
} from "@/app/api/service/websiteinformationApi";

/**
 * 데이터 변환 ResponseWebsiteInformation -> UpdateWebsiteInformation
 * @param responseData
 */
function transformToUpdateWebsiteInformation(
  responseData: ResponseWebsiteInformation
): UpdateWebsiteInformation {
  const {
    representativeLawyerId = 0, // undefined 일 경우 0
    adResponsibleLawyerId = 0, // undefined 일 경우 0
    ...rest
  } = responseData;

  return {
    ...rest,
    representativeLawyerId,
    adResponsibleLawyerId,
  };
}

/**
 * 휴대전화 검증
 * @param phone 번호
 */
function validatePhoneNumber(phone: string): boolean {
  const regex = /^(\d{2,4}-?\d{3,4}-?\d{4}|\d{4}-?\d{4})$/;

  return regex.test(phone);
}

export { transformToUpdateWebsiteInformation, validatePhoneNumber };
