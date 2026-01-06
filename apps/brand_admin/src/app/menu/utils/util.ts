import { ResponseUserMenu, SaveUserMenu } from "@/app/api/service/userMenuApi";

/**
 * 데이터 변환 ResponseMenu -> UpdateMenu
 * @param responseData
 */
function transformToSaveUserMenu(
  responseData?: ResponseUserMenu
): SaveUserMenu {
  if (responseData) {
    return {
      id: responseData.id,
      menuSeq: responseData.menu?.id || 0,
      name: responseData.name,
      status: responseData.status,
      orderNumber: responseData.orderNumber,
      parentId: responseData.parentId,
      centerSeq: responseData.centerSeq,
      keywords: responseData.keywords,
      seoList: responseData.seoList,
      urlSlug: responseData.urlSlug,
    };
  } else {
    return {
      menuSeq: 0,
      name: "",
      status: "DISABLED",
      orderNumber: 0,
      parentId: 0,
      centerSeq: 0,
      keywords: "[]",
      seoList: [],
      urlSlug: "",
    };
  }
}

export { transformToSaveUserMenu };
