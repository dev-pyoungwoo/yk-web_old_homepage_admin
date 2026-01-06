import { apiFetchFactory } from "@/app/api/ApiFetchFactory";

export type MenuMapping = {
  menuIds: number[];
  parentId?: number;
  groupName: string;
};

export type MenuMappingInsert = MenuMapping & {};

export type MenuMappingUpdate = MenuMapping & {
  id: number;
};

export type MenuMappingResponse = {
  id: number;
  groupName: string;
  menuId: string;
  menuName: string;
  parentId: number;
  children: MenuMappingResponse[];
};

const BaseUrl = "/menu/mapping";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * 메뉴-그룹 매핑 등록
 * @param data
 */
export const createMenuMapping = async (data: MenuMappingInsert) => {
  return await api.post<MenuMappingResponse>(data);
};

/**
 * 메뉴-그룹 매핑 수정
 * @param id
 * @param data
 */
export const updateMenuMapping = async (
  id: number,
  data: MenuMappingUpdate
) => {
  return await api.patch<MenuMappingResponse>(id, data);
};

/**
 * 메뉴-그룹 매핑 리스트 조회
 */
export const selectMenuMapping = async () => {
  return await api.get<MenuMappingResponse[]>();
};

/**
 * 메뉴-그룹 매핑 단일 조회
 */
// export const selectMenuMappingById = async (id: number) => {
//   return await api.get<MenuMappingResponse[]>(id);
// };
