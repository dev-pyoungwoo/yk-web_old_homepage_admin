import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { ResultLawyer } from "@/app/api/service/lawyerApi";

export type LawyerCenterMapping = {
  centerId: number;
  lawyerId: number;
  orderNumber: number;
};

//구성원 순서 정렬
export const LawyerUpdateOrder = async (
  data: LawyerCenterMapping[],
  apiUrl: string
) => {
  const api = apiFetchFactory(apiUrl);
  return await api.post<Response>(data);
};
