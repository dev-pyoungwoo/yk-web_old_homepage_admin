import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";

/**
 * 관리자 메뉴 타입 정의
 */
export type AuthMenu = {
  id: number;
  name: string;
  parentId: number | null;
  orderNumber: number;
  menu?: {
    id: number;
    name: string;
    urlSlug: string;
  };
  children?: AuthMenu[];
  directory: boolean;
};

/**
 * 폴더 생성 요청 타입
 */
export type CreateFolderRequest = {
  authAccountId: number;
  name: string;
  parentId: number | null;
  orderNumber: number;
};

/**
 * 메뉴 항목 추가 요청 타입
 */
export type CreateMenuItemRequest = {
  authAccountId: number;
  parentId: number;
  menuId: number;
  name: string;
  orderNumber: number;
};

/**
 * 메뉴 수정 요청 타입
 */
export type UpdateMenuRequest = {
  authAccountId: number;
  adminMenuId: number;
  name?: string;
  parentId?: number | null;
  orderNumber: number;
  menuId?: number;
};

const BASE_URL = "/menu/auth";

/**
 * 관리자 계정에게 할당된 메뉴 조회
 */
export const getAuthMenuList = async (
  authAccountId: number
): Promise<AuthMenu[]> => {
  const response = (await apiFetch(`${BASE_URL}/${authAccountId}`, {
    method: "GET",
  })) as ServiceResponse<AuthMenu[]>;

  return response.data;
};

/**
 * user_menu 폴더 생성
 */
export const createMenuFolder = async (
  data: CreateFolderRequest
): Promise<number> => {
  const { authAccountId, name, parentId, orderNumber } = data;

  // 쿼리 파라미터 구성
  const params = new URLSearchParams();
  params.append("name", name);
  if (parentId !== null) {
    params.append("parentId", String(parentId));
  }
  params.append("orderNumber", String(orderNumber));

  const response = (await apiFetch(
    `${BASE_URL}/${authAccountId}?${params.toString()}`,
    {
      method: "POST",
    }
  )) as ServiceResponse<number>;

  return response.data;
};

/**
 * 생성된 폴더에 메뉴 추가
 */
export const createMenuItem = async (
  data: CreateMenuItemRequest
): Promise<number> => {
  const { authAccountId, parentId, menuId, name, orderNumber } = data;

  // 쿼리 파라미터 구성
  const params = new URLSearchParams();
  params.append("menuId", String(menuId));
  if (name) {
    params.append("name", name);
  }
  params.append("orderNumber", String(orderNumber));

  const response = (await apiFetch(
    `${BASE_URL}/${authAccountId}/${parentId}?${params.toString()}`,
    {
      method: "POST",
    }
  )) as ServiceResponse<number>;

  return response.data;
};

/**
 * user_menu 정보 수정
 */
export const updateAuthMenu = async (
  data: UpdateMenuRequest
): Promise<number> => {
  const { authAccountId, adminMenuId, name, parentId, orderNumber, menuId } =
    data;

  // 쿼리 파라미터 구성
  const params = new URLSearchParams();
  if (name) {
    params.append("name", name);
  }
  if (parentId !== null && parentId !== undefined) {
    params.append("parentId", String(parentId));
  }
  if (menuId !== undefined) {
    params.append("menuId", String(menuId));
  }
  params.append("orderNumber", String(orderNumber));

  const response = (await apiFetch(
    `${BASE_URL}/${authAccountId}/${adminMenuId}?${params.toString()}`,
    {
      method: "PATCH",
    }
  )) as ServiceResponse<number>;

  return response.data;
};

/**
 * 관리자 계정에게 할당된 메뉴 삭제
 */
export const deleteAuthMenu = async (
  authAccountId: number,
  menuId: number
): Promise<void> => {
  await apiFetch(`${BASE_URL}/${authAccountId}/${menuId}`, {
    method: "DELETE",
  });
};
