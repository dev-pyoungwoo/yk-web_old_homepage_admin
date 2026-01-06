
'use client';

import SearchContainer from "@/components/layout/SearchContainer";
import { AdminGrid, ColumnDef } from "@/components/grid";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import SearchCalendarBox from "@/components/search/SearchCalendarBox";
import { DataType } from "@/components/inputs";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import { getDynamicFields, useSearchParams } from "@/hooks/useSearchParams";
import { convertRecordToDataType } from "@/app/board/utils/util";
import {
  BoardQALoungeResponse,
  findBoardQALoungeByAll,
} from "@/app/api/service/QALoungeApi";
import BusinessCategorySearchSelect from "@/app/category/component/BusinessCategorySearchSelect";
import { TitleBox } from "@/components/box";

// 20250723

import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "@/../public/icon/circle-plus-primary.svg";


type BoardQaProps = {
  initOptions: CheckBoxBundleProps["initOptions"];
  qaCategoryOptions: CheckBoxBundleProps["initOptions"];
};

const QALoungeSelect = ({
  initOptions,
  qaCategoryOptions,
}: BoardQaProps) => {


  const router = useRouter();
  const pathname = usePathname();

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
  } = useSearchParams<BoardQALoungeResponse>();

  /* 검색 관련 */
  const dynamicFields = getDynamicFields(columnDefs, "title|") as DataType[];

  const [qaCategoryOptionsList] = useState<DataType[]>(
    convertRecordToDataType(qaCategoryOptions)
  );

  // 페이지 변경 Handler
  const onPageChangeGetApiPageContent = async (page: number, size: number) => {
    return handlePageChange(findBoardQALoungeByAll, page, size);
  };

  const onSearchApiPageContent = (
    selectValue: StringNumberEmptyType,
    searchValue: StringUndefinedType
  ) => {
    executeSearch(findBoardQALoungeByAll, selectValue, searchValue);
  };

  useEffect(() => {
    columnDefs[3].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 초기 데이터 호출
    executeSearch(findBoardQALoungeByAll, null, undefined);
  }, [router]);

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"Q&A 라운지"}>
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
          initOptions={qaCategoryOptionsList}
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
      <AdminGrid
        rowData={boardList ?? []}
        pagination={{ total, limit: 50 }}
        onPageChange={onPageChangeGetApiPageContent}
        autoSizing={true}
        columnDefs={columnDefs}
      />
    </>
  )
}

export default QALoungeSelect;


type StringUndefinedType = string | undefined;
type StringNumberEmptyType = StringUndefinedType | number | null;

const columnDefs: ColumnDef<BoardQALoungeResponse>[] = [
  { field: "id", headerName: "No", width: 100 },
  { field: "parentCodeName", headerName: "대분류" },
  { field: "codeName", headerName: "중분류" },
  { field: "title", headerName: "제목", cellClass: "link" },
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
    valueFormatter: (params) => new Date(params.value).toLocaleDateString(),
  },
  { field: "hit", headerName: "조회수" },
];

const locationReload = () => {
  if (location) location.reload();
};
