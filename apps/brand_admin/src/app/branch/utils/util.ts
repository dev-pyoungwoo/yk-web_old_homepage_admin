// 공통코드 -> DataType 변환
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { DataType } from "@/components/inputs";
import { ResponseBranch, UpdateBranch } from "@/app/api/service/branchApi";

/**
 * common Code -> DataType 변환 (select box data)
 * @param commonCode
 */
const convertToDataType = (commonCode: CommonCodeResultProps): DataType => {
  return {
    id: commonCode.id,
    text: commonCode.name, // 코드명(name) -> text
    code: commonCode.code,
  };
};

/**
 * 데이터 변환 ResponseBranch -> UpdateBranch
 * @param response
 */
function transformToUpdateBranch(response: ResponseBranch): UpdateBranch {
  const {
    id,
    address,
    branchName,
    introImg = null,
    mapImg = null,
    orderNumber,
    regionCode,
    status,
    telephoneNumber,
  } = response;

  return {
    id,
    address,
    branchName,
    introImg,
    mapImg,
    orderNumber,
    regionCode,
    status,
    telephoneNumber,
  };
}

export { convertToDataType, transformToUpdateBranch };
