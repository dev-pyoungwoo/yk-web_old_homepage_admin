import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";

export type MenuBase = {
  /** 메뉴 이름 */
  name: string;

  /** urlSlug - SEO 친화적인 URL */
  urlSlug: string;

  /** 사용여부 */
  status: string;

  /** 관리자 / 사용자 여부 */
  isAdmin: boolean;
};

export const defaultMenu: CreateMenu = {
  name: "",
  urlSlug: "",
  status: "DISABLED",
  isAdmin: false,
};

export type CreateMenu = MenuBase;
export type UpdateMenu = MenuBase & {
  id: number;
};

export type ResponseMenu = MenuBase & {
  /** 순번 */
  no: number;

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
};

const BaseUrl = "/menu";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * 메뉴 전체 조회
 * @param page
 * @param size
 * @param all
 */
export const menuSelectByAll = async (
  page: number = 0,
  size: number = 20,
  all: boolean = false
) => {
  return await api.get<{
    totalElements: number;
    content: ResponseMenu[];
  }>(`?page=${page}&size=${size}&sort=${"id,desc"}&all=${all}`);
};

/**
 * 메뉴 등록
 * @param data
 */
export const createMenu = async (data: CreateMenu) => {
  return await api.post<ResponseMenu>(data);
};

/**
 * 메뉴 단건 조회
 * @param id
 */
export const selectMenu = async (id: string) => {
  return await api.get<ResponseMenu>(id);
};

/**
 * 메뉴 수정
 * @param data
 */
export const updateMenu = async (data: UpdateMenu) => {
  return await api.patch<string>(data.id, data);
};

/**
 * 메뉴 일괄 삭제
 * @param ids
 */
export const deleteMenu = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};

/**
 * 센터별 사용자 메뉴 조회(미동록 메뉴)
 * @param centerId
 */
export const menuSelectByClient = async (centerId: string) => {
  return (await apiFetch(`${BaseUrl}/client/${centerId}`, {
    method: "GET",
  })) as ServiceResponse<ResponseMenu[]>;
};

/**
 * 센터별 사용자 메뉴( SELECT BOX OPTIONS )
 * @param centerId
 */
export const menuSelectByClientOption = async (centerId: string) => {
  const menu = await menuSelectByClient(centerId);

  return [
    { id: null, text: "메뉴를 선택해주세요" }, // 맨 앞에 추가
    ...menu.data.map((item) => ({
      id: item.id,
      text: item.name,
    })),
  ];
};
