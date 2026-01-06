import { BranchInformationSelect } from "@/app/api/service/branchInformationApi";
import { CenterInformationSelect } from "@/app/api/service/centerInformationApi";
import { CommonCodeSelect } from "@/app/api/service/commonCodeApi";
import { LawyerSelect } from "@/app/api/service/lawyerApi";
import { useQuery } from "@tanstack/react-query";

export const useCommonCodeQuery = () => {
  return useQuery({
    queryKey: ["common-code"],
    queryFn: () => CommonCodeSelect(),
  });
};

export const useCenterQuery = () => {
  return useQuery({
    queryKey: ["center"],
    queryFn: () => CenterInformationSelect(),
  });
};

export const useLawyerQuery = () => {
  return useQuery({
    queryKey: ["lawyer"],
    queryFn: () => LawyerSelect(),
  });
};

export const useBranchInformationQuery = () => {
  return useQuery({
    queryKey: ["branch-information"],
    queryFn: () => BranchInformationSelect(),
  });
};
