"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "@/../public/icon/circle-plus-primary.svg";
import { useMessageStore } from "@/store/MessageStore";
import { usePathname, useRouter } from "next/navigation";
import SearchContainer from "@/components/layout/SearchContainer";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import { DataType } from "@/components/inputs";
import { AdminGrid, ColumnDef } from "@/components/grid";
import {
  deleteMenu,
  menuSelectByAll,
  ResponseMenu,
} from "@/app/api/service/menuApi";

// 테이블 필드
const columnDefs: ColumnDef<ResponseMenu>[] = [
  {
    field: "no",
    headerName: "No",
  },
  {
    field: "name",
    headerName: "이름",
    cellClass: "text-primary-500 hover:underline cursor-pointer",
  },
  { field: "urlSlug", headerName: "urlSlug" },
  {
    field: "createdAt",
    headerName: "등록일",
    valueFormatter: ({ value }) => {
      if (!value) return "";
      const date = new Date(value);

      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");

      return `${year}-${month}-${day} ${hours}:${minutes}`;
    },
  },
  {
    field: "admin",
    headerName: "노출 대상",
    cellRenderer: (params: { value: boolean }): string => {
      return params.value ? "관리자" : "사용자";
    },
  },
  {
    field: "status",
    headerName: "상태",
    cellRenderer: (params: { value: string }): string => {
      return params.value === "ENABLED" ? "사용" : "미사용";
    },
  },
];

const getDynamicFields = (
  columnDefs: ColumnDef<ResponseMenu>[],
  filterFields: string // 검색어 필터 필드 (전체 부분)
) => {
  const dynamicFields = columnDefs
    .filter((item) => filterFields.includes(item.field))
    .map((item) => ({
      id: item.field,
      text: item.headerName,
    }));

  // "전체" 필드를 맨 앞에 추가
  return [{ id: filterFields, text: "전체", checked: true }, ...dynamicFields];
};

/**
 * 페이지 이동
 * @param page
 * @param size
 */
const onPageChangeGetApiPageContent = async (page: number, size: number) => {
  const res = await menuSelectByAll(page, size);
  return res.data.content || [];
};

type Props = {
  initOptions: CheckBoxBundleProps["initOptions"];
};

const MenuSelect = ({ initOptions }: Props) => {
  const { actions } = useMessageStore();
  const router = useRouter();
  const pathname = usePathname();
  const checkBoxBundleRef = useRef<{
    getState: () => Record<string, (string | number)[]>;
  } | null>(null);
  const [dynamicFields] = useState<DataType[]>(
    () => getDynamicFields(columnDefs, "name|urlSlug") as DataType[]
  );
  const [total, setTotal] = useState<number>(0);
  const [initData, setInitData] = useState<ResponseMenu[]>();
  useEffect(() => {
    columnDefs[1].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 데이터 호출
    menuSelectByAll(0, 5).then((res) => {
      setInitData(res.data.content || []);
      setTotal(res.data?.totalElements || 0);
      console.log(res.data?.content);
    });
  }, []);

  // DELETE API
  const handleDelete = useCallback(
    async (data: { id: number }[]) => {
      const seqList = data.map((item) => item.id);
      if (!seqList.length) return;

      // 삭제 확인 후 API 호출
      actions.confirm("삭제 하시겠습니까?", async () => {
        const res = await deleteMenu(seqList); // API 호출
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
      <TitleBox title={"메뉴 관리 (super)️🐕🐈"}>
        <Link href={`${pathname}/insert`}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      {/* 검색 및 필터 */}
      <SearchContainer
        data={dynamicFields}
        searchOnClick={(fieldName, searchValue) => {
          // handleFilter(fieldName, searchValue);
        }}
        resetOnClick={() => location.reload()}>
        {/* 1. 체크 박스 */}
        <SearchCheckBoxBundle
          ref={checkBoxBundleRef}
          initOptions={initOptions}
        />
      </SearchContainer>

      {/* 홈페이지 정보 데이터 테이블 */}
      <div>
        <AdminGrid<ResponseMenu>
          rowData={initData ?? []}
          pagination={{ total }}
          columnDefs={columnDefs}
          autoSizing={true}
          onPageChange={onPageChangeGetApiPageContent}
          onDelete={(data) => handleDelete(data as { id: number }[])}
        />
      </div>
    </>
  );
};

export default MenuSelect;
