"use client";

import { useSearchParams } from "next/navigation";
import MenuSetting from "./_component/MenuSetting";

const MenuPage = () => {
  const searchParams = useSearchParams();
  const authAccountId = searchParams.get("accountId");
  const accountName = searchParams.get("accountName");

  if (!authAccountId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-red-600 font-semibold">
            관리자 계정을 선택해주세요.
          </p>
          <p className="text-sm text-gray-600 mt-2">
            URL에 accountId 파라미터가 필요합니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen p-6">
      <MenuSetting
        authAccountId={Number(authAccountId)}
        accountName={accountName || undefined}
      />
    </div>
  );
};

export default MenuPage;
