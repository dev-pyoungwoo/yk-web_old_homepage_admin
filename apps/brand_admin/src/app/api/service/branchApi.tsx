import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { Address, FileData, ServiceResponse } from "@/app/api/types";
import { apiFetch } from "@/app/api/ApiFetch";

export type BranchBase = {
  /** RegionCode 타입, 예시로 "SEOUL" */
  regionCode?: string;

  /** 이름: 필수 입력, 최대 50자 */
  branchName?: string;

  /** 전화번호: 최대 50자, 유효한 전화번호 형식이어야 함 */
  telephoneNumber?: string;

  /** 주소 - (우편번호 / 주소 / 상세주소) */
  address?: Address;

  /** 사용 여부(노출 여부) */
  status: string;

  /** 노출 순서 */
  orderNumber: number;

  /** 약도 이미지 업로드 객체 */
  mapImg?: File | null;

  /** 분사무소 소개 이미지 업로드 객체 */
  introImg?: File[] | null;
};

export const defaultBranchInfo: CreateBranch = {
  branchName: "",
  orderNumber: 0,
  status: "DISABLED",
  regionCode: "",
  telephoneNumber: "",
  address: {
    zipcode: "",
    address: "",
    addressDetail: "",
  },
  mapImg: null,
  introImg: null,
};

export type CreateBranch = BranchBase;
export type UpdateBranch = BranchBase & {
  id: number;
  /** 소개 이미지 업데이트를 위한 데이터 */
  introImgGroupId?: number;
  imgIds?: number[];
};

export type ResponseBranch = BranchBase & {
  /** ID */
  id: number;

  /** 생성 시각 */
  createdAt: Date;

  /** 생성한 유저 ID */
  createId: number;

  /** 수정 시각 */
  updatedAt: Date;

  /** 수정한 유저 ID */
  updateId: number;

  /** 약도 이미지 */
  locationMapImage: FileData;

  /** 분사무소 소개 이미지 */
  branchIntroImage: FileData[];
};

const BaseUrl = "/branch_information";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * 분사무소 정보 전체 조회
 * @param page  현재 page
 * @param size  한페이지에 노출 할 데이터 수
 */
export const loadBranches = async (page: number = 0, size: number = 20) => {
  return await api.get<{
    totalElements: number;
    content: ResponseBranch[];
  }>(`?page=${page}&size=${size}&sort=${"orderNumber,asc"}`);
};

/**
 * 분사무소 전체 조회 ( 리스트 )
 */
export const selectALLBranches = async () => {
  return (await apiFetch(`${BaseUrl}/all`, {
    method: "GET",
  })) as ServiceResponse<ResponseBranch[]>;
};

/**
 *  분사무소 select box options (전체 옵션 없음)
 */
export const BranchOptionsWithoutAll = async () => {
  const branchData = await selectALLBranches();
  return branchData.data
    .filter((data) => data.status === "ENABLED")
    .map((center) => ({
      id: center.id,
      text: center.branchName,
    }));
};

/**
 * 분사무소 정보 등록
 * @param props
 */
export const createBranch = async (props: CreateBranch) => {
  const formData = new FormData();
  const { mapImg, introImg, ...rest } = props;

  // 1. dto json data
  formData.append(
    "dto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 약도 이미지
  if (mapImg) formData.append("mapImg", mapImg);

  // 3. 분사무소 소개 이미지
  if (introImg && introImg?.length > 0) {
    introImg?.forEach((image) => {
      formData.append("introImg", image);
    });
  }

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<ResponseBranch>;
};

/**
 * 분사무소 정보 단건 조회
 * @param id  > seq
 */
export const selectBranch = async (id: string) => {
  return await api.get<ResponseBranch>(id);
};

/**
 * 분사무소 정보 업데이트
 * @param props > 업데이트 정보
 */
export const updateBranch = async (props: UpdateBranch) => {
  const formData = new FormData();
  const { id, mapImg, introImg, ...rest } = props;

  // 1. dto json data
  formData.append(
    "dto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 약도 이미지
  if (mapImg) formData.append("mapImg", mapImg);

  // 3. 분사무소 소개 이미지
  if (introImg && introImg?.length > 0) {
    introImg?.forEach((image) => {
      formData.append("introImg", image);
    });
  }
  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<string>;
};

/**
 * 분사무소 데이터 일괄 삭제
 * @param ids
 */
export const deleteBranch = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
