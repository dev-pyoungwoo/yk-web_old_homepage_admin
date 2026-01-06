import { apiFetchFactory } from "@/app/api/ApiFetchFactory";

export type BranchInformationInsertDTO = {
  /** RegionCode 타입, 예시로 "SEOUL" */
  regionCode?: string; // Java enum과 대응. 필요에 따라 string literal union 타입으로 정의 가능.

  /** 이름: 필수 입력, 최대 50자 */
  branchName: string;

  /** 전화번호: 최대 50자, 유효한 전화번호 형식이어야 함 */
  telephoneNumber?: string;

  /** 주소: 최대 300자 */
  address?: string;

  /** 상세주소: 최대 300자 */
  addressDetail?: string;
};

export type BranchInformationResponseDTO = {
  /** ID */
  id: number;

  /** RegionCode 타입 - 문자열 또는 특정 enum 값 (예: "SEOUL", "BUSAN" 등) */
  regionCode: string; // Java의 Enum, 필요에 따라 string literal union type으로 정의 가능

  /** 지점명 */
  branchName: string;

  /** 전화번호 */
  telephoneNumber: string;

  /** 주소 */
  address: string;

  /** 상세주소 */
  addressDetail: string;

  /** 순서 번호 */
  orderNumber: number;

  /** 삭제 여부 */
  deleted: boolean;

  /** 생성 시각 */
  createdAt: string; // ISO 8601 형식의 날짜/시간 문자열로 변환

  /** 생성한 유저 ID */
  createId: number;

  /** 수정 시각 */
  updatedAt: string; // ISO 8601 형식의 날짜/시간 문자열로 변환

  /** 수정한 유저 ID */
  updateId: number;
};

export type BranchInformationUpdateDTO = {
  /** RegionCode 타입 - 예: "SEOUL" */
  regionCode?: string; // Java Enum과 맞춤, 필요에 따라 string literal union 타입으로 정의 가능

  /** 지점명 - 필수 입력, 최대 50글자 */
  branchName: string;

  /** 전화번호 - 최대 50글자 */
  telephoneNumber?: string;

  /** 주소 - 최대 300글자 */
  address?: string;

  /** 상세주소 - 최대 300글자 */
  addressDetail?: string;
};

const api = apiFetchFactory("/branch_information");

export const BranchInformationSelect = async () => {
  return await api.get<{content: BranchInformationResponseDTO[]}>('?page=0&size=40');
};

export const BranchInformationInsert = async (
  props: BranchInformationInsertDTO
) => {
  return await api.post<BranchInformationInsertDTO>(props);
};

export const BranchInformationUpdate = async (
  props: BranchInformationUpdateDTO
) => {
  return await api.post<BranchInformationUpdateDTO>(props);
};
