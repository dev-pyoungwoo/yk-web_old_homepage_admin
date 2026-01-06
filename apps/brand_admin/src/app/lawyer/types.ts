import { DataType } from "@/components/inputs/types";
import { ResultLawyer } from "@/app/api/service/lawyerApi";

/** 커스텀으로 추가된 타입 DataType 과 MultiSelectItem 타입을 가져와서 만듬*/
export type CustomDataType = DataType & {
  depths: MultiSelectItem[];
};

export type CustomDataType2 = DataType & {
  children?: DataType[];
};

export type MultiSelectItem = {
  id: number;
  text: string;
  checked?: boolean;
};

export type MultiSelectItem2 = {
  id: number;
};

export type ResultLawyerOmit = Omit<
  ResultLawyer,
  | "commonCodeMembershipClassificationChildId"
  | "commonCodeMembershipClassificationParentId"
  | "business"
> & {
  commonCodeMembershipClassificationParentId: string;
  commonCodeMembershipClassificationChildId: string;
  business: string[];
};

export type ResultLawyerOmitFilter = Omit<
  ResultLawyer,
  | "branchInformation"
  | "commonCodeMembershipClassificationParentId"
  | "commonCodeMembershipClassificationChildId"
  | "dateOfBirth"
  | "dateOfJoining"
  | "business"
> & {
  branchInformation: string;
  commonCodeMembershipClassificationParentId: string;
  commonCodeMembershipClassificationChildId: string;
  dateOfBirth: string;
  dateOfJoining: string;
  business: string[];
};
