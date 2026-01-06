import { CreateBranch } from "@/app/api/service/branchApi";

export const createValidation = (data: CreateBranch) => {
  if (!data.branchName) return "분사무소 명을 입력하세요.";
  if (!data.regionCode) return "지역을 선택해 주세요.";
  return null;
};
