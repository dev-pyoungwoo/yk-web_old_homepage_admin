import { apiFetchFactory } from "@/app/api/ApiFetchFactory";

export type AuthMenuResultType = {
  id: number;
  name: string;
  urlSlug?: string;
  orderNumber: number;
  isDirectory: boolean;
  parentId?: number;
  children?: AuthMenuResultType[]; // 자기 자신을 참조하는 배열
};

const api = apiFetchFactory("/menu/auth");

const findAccountMenus = (accountNumber: number) => {
  return api.get<AuthMenuResultType[]>(accountNumber);
};

const exportApi = {
  findAccountMenus,
};

export default exportApi;
