import {
  apiFetchFactory,
  MultiPartApiFetchFactory,
} from "@/app/api/ApiFetchFactory";
import { DataType } from "@/components/inputs";
import { ResultLawyerType, UpdateLawyerType } from "@/app/api/service/lawyer/type";

const api = apiFetchFactory("/lawyer");
const MultiPartApi = MultiPartApiFetchFactory("/lawyer/batch");

export const LawyerSelect = async () => {
  return await api.get<ResultLawyerType[]>();
};

export const LawyerSelectGroupByCenter = async (id: number) => {
  return await api.get<ResultLawyerType[]>(id);
};

export const LawyerInsert = async (props: FormData) => {
  return await api.post<ResultLawyerType>(props);
};

export const LawyerUpdate = async (id: number, props: UpdateLawyerType) => {
  return await api.patch<ResultLawyerType>(id, props);
};

//MultiPart
export const MultiPartLawyerInsert = async (props: FormData) => {
  return await MultiPartApi.post<ResultLawyerType>(props);
};

export const MultiPartLawyerUpdate = async (id: number, props: FormData) => {
  return await MultiPartApi.patch(id, props);
};

/**
 * 변호사 Option data
 */
export const getLawyerOptions = async () => {
  return await api.get<DataType[]>("options");
};
