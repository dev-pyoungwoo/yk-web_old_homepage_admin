"use client";

import { NormalButton } from "@/components/buttons";
import { resetAccount } from "./actions";
import { CellClassParams } from "ag-grid-community";
import { copyToClipboard } from "@/lib/utils";
import { useRouter } from "next/navigation";

export const deleteRender = (
  params: CellClassParams<{
    id: number;
    name: string;
    email: string;
    role: string;
  }>
) => {
  return (
    <div className="flex w-full h-full items-center justify-center">
      <NormalButton
        size="sm"
        title="초기화"
        onClick={async () => {
          const success = await resetAccount(params.data?.email || "");
          if (success.success) {
            copyToClipboard(success.data);
            alert(
              "계정이 초기화되었습니다.\n초기화된 비밀번호가 클립보드에 복사 되었습니다."
            );
          } else {
            alert("계정 초기화에 실패했습니다.\n에러: " + success.error);
          }
        }}
      />
    </div>
  );
};

export const useAccountMenuMoveRender = () => {
  const router = useRouter();

  const AccountMenuMoveRender = (params: CellClassParams<{ id: number }>) => {
    return (
      <div className="flex w-full h-full items-center justify-center">
        <NormalButton
          size="sm"
          title="메뉴 등록"
          onClick={() => {
            router.push(`/system/account/menu?accountId=${params.data?.id}`);
          }}
        />
      </div>
    );
  };

  return AccountMenuMoveRender;
};
