import { AuthMenu } from "../_api/authMenuApi";

/**
 * 메뉴 트리를 orderNumber 기준으로 정렬합니다.
 * 재귀적으로 모든 자식 노드도 정렬합니다.
 */
export function sortMenuTree(menus: AuthMenu[]): AuthMenu[] {
  if (!menus || menus.length === 0) {
    return menus;
  }

  // 현재 레벨 정렬
  const sorted = [...menus].sort((a, b) => {
    // orderNumber로 먼저 정렬
    if (a.orderNumber !== b.orderNumber) {
      return a.orderNumber - b.orderNumber;
    }
    // orderNumber가 같으면 id로 정렬
    return a.id - b.id;
  });

  // 각 메뉴의 children도 재귀적으로 정렬
  return sorted.map((menu) => ({
    ...menu,
    children: menu.children ? sortMenuTree(menu.children) : undefined,
  }));
}
