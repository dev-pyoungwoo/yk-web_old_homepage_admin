import { BranchInformationResponseDTO } from "@/app/api/service/branchInformationApi";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";

// 1depth -> 2depth 찾기
export const find1DepthAnd2DepthBusinessCategory = (
  commonCodes: CommonCodeResultProps[],
  depth1Value: string,
  depth2Value: string
) => {
  const businessCategories = commonCodes.filter(
    (code) =>
      code.groupCode.includes("BUSINESS_CATEGORY_1") &&
      code.useStatus === "ENABLED"
  );
  const findDepth1 = businessCategories.find(
    (item) => item.name === depth1Value
  );

  if (findDepth1) {
    const findDepth2 = findDepth1.children.find(
      (item) => item.name === depth2Value
    );
    if (findDepth2) {
      return findDepth2.id;
    }
  }

  return null;
};

// 무작위 (첫번째 기준) 2depth 찾기
export const find2DepthBusinessCategory = (
  businessCategories: CommonCodeResultProps[],
  depth2Values: string[]
) => {
  const businessCategories11 = businessCategories.filter(
    (code) =>
      code.groupCode.includes("BUSINESS_CATEGORY_2") &&
      code.useStatus === "ENABLED"
  );
  return depth2Values.map((depth2Value: string) => {
    const findDepth2 = businessCategories11.find(
      (item) => item.name === depth2Value
    );
    return findDepth2 ? findDepth2.id : depth2Value;
  });
};

// 사무소 찾기 ( 이름을 포함하는 사무소 찾기 )
export const findBranchInformation = (
  branchInformation: BranchInformationResponseDTO[],
  branchName: string
) => {
  return branchInformation.find((item) => item.branchName.includes(branchName))
    ?.id;
};

// 변호사 찾기 ( 이름과 사무소 정보로 찾기 )
export const findLawyer = (
  branchInformation: any,
  lawyer: any,
  lawyerNames: string[]
) => {
  return lawyerNames.map((name) => {
    const [lawyerName, branchName] = getBranchName(name);
    const branchInformationId = findBranchInformation(
      branchInformation,
      branchName
    );
    const findLawyer = lawyer.find((item: any) => {
      if (item.name === lawyerName) {
        // branchName이 있으면 사무소 정보로 찾기
        if (branchName && item.branchInformationId === branchInformationId) {
          return true;
        }
        // branchName이 없으면 변호사 이름만 찾기
        return true;
      }
      return false;
    })?.id;

    return findLawyer ? findLawyer : name;
  });
};

// 변호사 이름에서 변호사 이름과 사무소명 분리
export const getBranchName = (lawyerName: string) => {
  const regex = /^([^\(]+)(?:\(([^)]+)\))?$/;
  const match = lawyerName.match(regex);

  if (!match) return [];

  const name = match[1].trim();
  const location = match[2]?.trim();

  return location ? [name, location] : [name];
};
