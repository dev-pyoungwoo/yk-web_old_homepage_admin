"use client";

import SearchContainer from "@/components/layout/SearchContainer";
import { AdminGrid, ColumnDef } from "@/components/grid";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import SearchCalendarBox from "@/components/search/SearchCalendarBox";
import { DataType } from "@/components/inputs";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import BusinessCategorySearchSelect from "@/app/category/component/BusinessCategorySearchSelect";
import { getDynamicFields, useSearchParams } from "@/hooks/useSearchParams";
import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "@/../public/icon/circle-plus-primary.svg";
import { formatDate } from "@/lib";
import { convertRecordToDataType } from "@/app/board/utils/util";
import {
  BoardLegalInfoResponse,
  findBoardLegalInfoAll,
} from "@/app/api/service/boardLegalInfoApi";
import { BoardBlogResponse } from "@/app/api/service/boardBlogApi";

// 업무분야(게시판)용 컬럼 정의
type BoardBusinessProps = {
  initOptions: CheckBoxBundleProps["initOptions"];
  businessCategoryOptions: CheckBoxBundleProps["initOptions"];
};
const DEFAULT_PAGE_SIZE = 50;

const BoardBusinessSelect = ({
  initOptions,
  businessCategoryOptions,
}: BoardBusinessProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [sortBy, setSortBy] = useState<string>("");

  const {
    startAt,
    endAt,
    data: boardList,
    total,
    checkBoxBundleRef,
    setStartAt,
    setEndAt,
    executeSearch,
    handlePageChange,
    handleCategoryChange,
  } = useSearchParams<BoardLegalInfoResponse>();

  /* 검색 관련 */
  const dynamicFields: DataType[] = [
    ...(getDynamicFields(columnDefs, "title|content") as DataType[]),
    { id: "content", text: "내용" }, // ← 리스트 맨 끝에 추가!
  ];

  const [businessCategoryOptionsList] = useState<DataType[]>(
    convertRecordToDataType(businessCategoryOptions)
  );

  // 페이지 변경 Handler
  const onPageChangeGetApiPageContent = async (page: number, size: number) => {
    return handlePageChange(findBoardLegalInfoAll, {
      page,
      size,
      sort: sortBy,
    });
  };

  const onSearchApiPageContent = (
    selectValue: StringNumberEmptyType,
    searchValue: StringUndefinedType
  ) => {
    executeSearch(findBoardLegalInfoAll, selectValue, searchValue, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  };

  useEffect(() => {
    columnDefs[1].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 초기 데이터 호출
    executeSearch(findBoardLegalInfoAll, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  }, [router]);

  // 정렬 조건 변경 시 재조회
  useEffect(() => {
    if (!sortBy) return;
    executeSearch(findBoardLegalInfoAll, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  }, [sortBy]);

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"법률 정보"}>
        <Link href={`${pathname}/insert`}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <SearchContainer
        data={dynamicFields}
        searchOnClick={onSearchApiPageContent}
        resetOnClick={locationReload}>
        {/* 1. 체크 박스 */}
        <SearchCheckBoxBundle
          ref={checkBoxBundleRef}
          initOptions={initOptions}
        />

        {/* 2. 업무분야 */}
        <BusinessCategorySearchSelect
          label={{ title: "업무분야" }}
          initOptions={businessCategoryOptionsList}
          onChange={handleCategoryChange}
        />

        {/* 3. 작성일시 */}
        <SearchCalendarBox
          label={{ title: "노출 기간" }}
          selectedPeriod={true} // 기본 고정값
          startAt={startAt}
          endAt={endAt}
          setStartAt={setStartAt}
          setEndAt={setEndAt}
        />
      </SearchContainer>
      <AdminGrid<BoardLegalInfoResponse>
        rowData={boardList ?? []}
        pagination={{ total, limit: DEFAULT_PAGE_SIZE, sortItems: orderItems }}
        onPageChange={onPageChangeGetApiPageContent}
        onSortChange={(sortType) => setSortBy(sortType + ",desc")}
        autoSizing={true}
        columnDefs={columnDefs}
      />
    </>
  );
};

export default BoardBusinessSelect;

type StringUndefinedType = string | undefined;
type StringNumberEmptyType = StringUndefinedType | number | null;

const locationReload = () => {
  if (location) location.reload();
};

export const orderItems = [
  { id: "publishedAt", text: "작성일시" },
  { id: "hit", text: "조회수" },
];

const columnDefs: ColumnDef<BoardBlogResponse>[] = [
  { field: "no", headerName: "No", width: 100 },
  { field: "title", headerName: "제목", cellClass: "link", width: 700 },
  {
    field: "status",
    headerName: "상태",
    cellRenderer: (params: { value: string }): string => {
      return params.value === "ENABLED" ? "공개" : "비공개";
    },
  },
  {
    field: "createdAt",
    headerName: "작성일시",
    valueFormatter: (params) => {
      return formatDate(params.value, true);
    },
  },
  { field: "hit", headerName: "조회수" },
];
