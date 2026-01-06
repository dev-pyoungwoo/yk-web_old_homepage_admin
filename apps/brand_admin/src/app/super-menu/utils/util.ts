import { ResponseMenu, UpdateMenu } from "@/app/api/service/menuApi";

/**
 * 데이터 변환 ResponseMenu -> UpdateMenu
 * @param responseData
 */
function transformToUpdateMenu(responseData: ResponseMenu): UpdateMenu {
  return {
    id: responseData.id,
    name: responseData.name,
    urlSlug: responseData.urlSlug,
    status: responseData.status,
    isAdmin: responseData.isAdmin,
  };
}

export { transformToUpdateMenu };
