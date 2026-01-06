import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { ResponseMenu } from "@/app/api/service/menuApi";
import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";

export type UserMenuBase = {
  /** 노출 메뉴 명(커스텀) */
  name: string;

  /** url_slug(커스텀) */
  urlSlug: string;

  /** title 태그 정보 */
  title?: string;

  /** 노출 순서 */
  orderNumber: number;

  /** 사용 여부 */
  status: string;

  /** 부모 seq */
  parentId?: number;

  /** 센터 seq */
  centerSeq: number;

  /** 추천 키워드(검색어) */
  keywords?: string;

  /** SEO INFO LIST */
  seoList?: MenuSeoBase[];
};

export type SaveUserMenu = UserMenuBase & {
  /** seq */
  id?: number;

  /** super 메뉴 seq */
  menuSeq: number;
};

export type ResponseUserMenu = UserMenuBase & {
  /** seq */
  id: number;

  /** super 메뉴 정보 */
  menu?: ResponseMenu;

  /** 하위 메뉴 */
  children?: ResponseUserMenu[];

  /** 등록일 */
  createAt?: Date;

  /** 등록자 */
  createId?: number;

  /** 수정일 */
  updateAt?: Date;

  /** 수정자 */
  updateId?: number;
};

const BaseUrl = "/user-menu";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * 메뉴 seo // TODO API 파일 분리
 */
export type MenuSeoBase = {
  /** menu id */
  menuId: number;

  /** 노출 여부 */
  status: string;

  /** 메타 태그 */
  meta: string;

  /** 메타 태그 */
  description: string;
};

/**
 * 사용자 메뉴 전체 조회
 */
export const userMenuSelectByAll = async (centerSeq: string) => {
  return await api.get<ResponseUserMenu[]>(centerSeq);
};

/**
 * DataType convert
 * @param menus
 */
export const toUserMenuOption = (menus: ResponseUserMenu[]) => {
  return [
    { id: null, text: "메뉴를 선택해주세요" },
    ...menus.map((menu) => ({
      id: menu.id,
      text: menu.name,
    })),
  ];
};

/**
 * Filter :: 1depth 메뉴 추출
 * @param menus
 */
export const filterTopLevelMenus = (
  menus: ResponseUserMenu[]
): ResponseUserMenu[] => {
  return menus.filter((menu) => menu.parentId === null);
};

/**
 * 사용자 메뉴 등록
 * @param props
 * @param center
 */
export const userMenuCreate = async (props: SaveUserMenu, center: string) => {
  return (await apiFetch(`${BaseUrl}/${center}`, {
    method: "POST",
    body: JSON.stringify(props),
  })) as ServiceResponse<ResponseUserMenu>;
};

/**
 * 사용자 메뉴 수정
 * @param data
 * @param id
 * @param center
 */
export const userMenuUpdate = async (
  data: SaveUserMenu,
  id: number,
  center: string
) => {
  return (await apiFetch(`${BaseUrl}/${center}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })) as ServiceResponse<ResponseUserMenu>;
};

/**
 * 사용자 메뉴 삭제
 * @param ids
 * @param center
 */
export const userMenuDelete = async (ids: number[], center: string) => {
  return (await apiFetch(`${BaseUrl}/${center}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
