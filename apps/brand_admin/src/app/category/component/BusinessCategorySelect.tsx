"use client";

import SearchContainer from "@/components/layout/SearchContainer";
import { AdminGrid, ColumnDef } from "@/components/grid";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BoardBusinessResultProps,
  findBoardBusinessByAll,
} from "@/app/api/service/boardBusinessApi";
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
  } = useSearchParams<BoardBusinessResultProps>();

  /* 검색 관련 */
  const dynamicFields = getDynamicFields(
    columnDefs,
    "title|content|description"
  ) as DataType[];

  const [businessCategoryOptionsList] = useState<DataType[]>(
    convertRecordToDataType(businessCategoryOptions)
  );

  // 페이지 변경 Handler
  const onPageChangeGetApiPageContent = async (page: number, size: number) => {
    return handlePageChange(findBoardBusinessByAll, {
      page,
      size,
    });
  };

  const onSearchApiPageContent = (
    selectValue: StringNumberEmptyType,
    searchValue: StringUndefinedType
  ) => {
    executeSearch(findBoardBusinessByAll, selectValue, searchValue, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
  };

  useEffect(() => {
    columnDefs[3].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 초기 데이터 호출
    executeSearch(findBoardBusinessByAll, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
  }, [router]);

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"업무분야 등록"}>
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
      <AdminGrid
        rowData={boardList ?? []}
        pagination={{ total, limit: DEFAULT_PAGE_SIZE }}
        onPageChange={onPageChangeGetApiPageContent}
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

// 버튼 렌더러
const OpenPreviewButton = (params: { value: string }) => {
  const codeId = params.value as string; // field: 'codeId' 값
  const url = `https://yklawfirm.co.kr/brand/board/business/${encodeURIComponent(codeId)}`;

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation(); // 행 선택/클릭 이벤트 막기
    window.open(url, "_blank", "noopener,noreferrer"); // 새 탭 열기 (보안 옵션)
  };

  return <InfoButton title={"미리보기"} onClick={handleClick} size={"sm"} />;
};

const columnDefs: ColumnDef<BoardBusinessResultProps>[] = [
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
    valueFormatter: (params) => {
      return formatDate(params.value, true);
    },
  },
  { field: "hit", headerName: "조회수" },
  {
    field: "codeId",
    headerName: "조회수",
    cellRenderer: OpenPreviewButton,
  },
];
