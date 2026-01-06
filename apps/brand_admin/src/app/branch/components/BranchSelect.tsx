"use client";

import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "@/../public/icon/circle-plus-primary.svg";
import SearchContainer from "@/components/layout/SearchContainer";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AdminGrid, ColumnDef } from "@/components/grid";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import {
  deleteBranch,
  loadBranches,
  ResponseBranch,
} from "@/app/api/service/branchApi";
import { usePathname, useRouter } from "next/navigation";
import { useMessageStore } from "@/store/MessageStore";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";

// 테이블 필드
const columnDefs: ColumnDef<ResponseBranch>[] = [
  { field: "orderNumber", headerName: "No" }, // 순서
  {
    field: "branchName",
    headerName: "분사무소명",
    cellClass: "text-primary-500 hover:underline cursor-pointer",
  },
  {
    field: "address",
    headerName: "분사무소주소",
    valueFormatter: ({ value }) => {
      return `${value.address}`;
    },
  },
  { field: "telephoneNumber", headerName: "연락처" },
  { field: "status", headerName: "상태" },
];

/**
 * 페이지 이동
 * @param page
 * @param size
 */
const onPageChangeGetApiPageContent = async (page: number, size: number) => {
  const res = await loadBranches(page, size);
  return res.data.content || [];
};

const BranchSelect = () => {
  const { actions } = useMessageStore();
  const router = useRouter();
  const pathname = usePathname();
  const checkBoxBundleRef = useRef<{ getState: () => undefined } | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [initData, setInitData] = useState<ResponseBranch[]>();
  const [checkboxOptions, setCheckboxOptions] = useState<
    CheckBoxBundleProps["initOptions"]
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    columnDefs[1].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 데이터 호출
    loadBranches(0, 5).then((res) => {
      setInitData(res.data.content || []);
      setTotal(res.data?.totalElements || 0);
    });
  }, []);

  // 컴포넌트 마운트 시 데이터 가져오기
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 체크박스 옵션 가져오기
        const checkboxResponse = await CommonCodeFindByGroupCode([
          "REGION_CODE",
          "USE_STATUS",
        ]);

        setCheckboxOptions(checkboxResponse.data || {});
      } catch (error) {
        console.log("데이터를 가져오는 중 오류가 발생했습니다:", error);
        actions.alert("데이터를 불러오는데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [actions]);

  // DELETE API
  const handleDelete = useCallback(
    async (data: { id: number }[]) => {
      const seqList = data.map((item) => item.id);
      if (!seqList.length) return;

      // 삭제 확인 후 API 호출
      actions.confirm("삭제 하시겠습니까?", async () => {
        const res = await deleteBranch(seqList); // API 호출
        if (res.code === 204) {
          location.reload(); // 데이터 갱신
        }
      });
    },
    [actions]
  );

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"사무소 관리"}>
        <Link href={"/branch/insert"}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <LoadingBar
        isLoading={isLoading}
        variant={"wave"}
        size={"lg"}
        color={"success"}
        position={"fixed"}
        backdrop={true}
        text={"데이터를 불러오는 중입니다."}
      />

      {/* 검색 및 필터 */}
      <SearchContainer
        searchOnClick={(fieldName, searchValue) => {
          console.log(fieldName, searchValue);
        }}
        // resetOnClick={() => location.reload()}>
        resetOnClick={() => location.reload()}>
        {/* 체크박스 */}
        {Object.keys(checkboxOptions).length > 0 && (
          <SearchCheckBoxBundle
            ref={checkBoxBundleRef}
            initOptions={checkboxOptions}
          />
        )}
      </SearchContainer>

      {/* 홈페이지 정보 데이터 테이블 */}
      <div>
        <AdminGrid<ResponseBranch>
          rowData={initData ?? []}
          pagination={{ total }}
          columnDefs={columnDefs}
          autoSizing={true}
          onPageChange={onPageChangeGetApiPageContent}
          onDelete={(data) =>
            handleDelete(data as { id: number }[])
          }></AdminGrid>
      </div>
    </>
  );
};

export default BranchSelect;
