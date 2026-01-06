import MenuSelect from "@/app/super-menu/components/MenuSelect";
import {
  CommonCodeFindByGroupCode,
  CommonCodeResultProps,
} from "@/app/api/service/commonCodeApi";

export default async function SuperMenu() {
  const initCheckboxOptions = await CommonCodeFindByGroupCode(["USE_STATUS"]);

  /* 노출 대상 옵션 생성 */
  const createAdminOption = (
    id: string,
    name: string,
    orderNumber: number
  ): CommonCodeResultProps => ({
    id,
    name,
    groupCode: "IS_ADMIN",
    code: id,
    description: "",
    orderNumber,
    useStatus: "ENABLED",
    parentId: 0,
    children: [],
  });

  // 옵션 생성
  const isAdminOptions: Record<string, CommonCodeResultProps[]> = {
    "IS_ADMIN": [
      createAdminOption("", "사용자", 1),
      createAdminOption("true", "관리자", 2),
    ],
  };

  const initOptions = {
    ...initCheckboxOptions.data,
    ...isAdminOptions,
  };

  return <MenuSelect initOptions={initOptions || {}} />;
}
