import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";
import { Counselor, CounselorFormData } from "../_types/counselor";

const BASE_URL = "/counselor";

// 전체 리스트 조회
export const getCounselorList = async (): Promise<Counselor[]> => {
  const response = await apiFetch<Counselor[]>(BASE_URL, {
    method: "GET",
  });

  return ((response as ServiceResponse<Counselor[]>).data || []) as Counselor[];
};

// 상담자 생성
export const createCounselor = async (
  data: CounselorFormData
): Promise<Counselor> => {
  const response = await apiFetch<Counselor>(BASE_URL, {
    method: "POST",
    body: JSON.stringify(data),
  });

  return (response as ServiceResponse<Counselor>).data as Counselor;
};

// 상담자 수정
export const updateCounselor = async (
  id: number,
  data: CounselorFormData
): Promise<Counselor> => {
  const response = await apiFetch<Counselor>(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

  return (response as ServiceResponse<Counselor>).data as Counselor;
};

// 상담자 삭제
export const deleteCounselor = async (id: number): Promise<void> => {
  await apiFetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
};
