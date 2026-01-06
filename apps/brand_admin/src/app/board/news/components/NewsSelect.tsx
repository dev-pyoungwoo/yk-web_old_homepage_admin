"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getDynamicFields, useSearchParams } from "@/hooks/useSearchParams";
import {
  BoardMediaNewsResponse,
  findBoardMediaNewsByAll,
} from "@/app/api/service/boardMediaNewsApi";
import { DataType } from "@/components/inputs";
import { AdminGrid, ColumnDef } from "@/components/grid";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "../../../../../public/icon/circle-plus-primary.svg";
import SearchCalendarBox from "@/components/search/SearchCalendarBox";
import SearchContainer from "@/components/layout/SearchContainer";
import { formatDate } from "@/lib";

// 업무분야(게시판)용 컬럼 정의
type BoardMediaNewsProps = {
  initOptions: CheckBoxBundleProps["initOptions"];
};

type StringUndefinedType = string | undefined;
type StringNumberEmptyType = StringUndefinedType | number | null;
const DEFAULT_PAGE_SIZE = 20;

const NewsSelect = ({ initOptions }: BoardMediaNewsProps) => {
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
  } = useSearchParams<BoardMediaNewsResponse>();

  /* 검색 관련 */
  const dynamicFields: DataType[] = [
    ...(getDynamicFields(columnDefs, "title|subTitle|content") as DataType[]),
    { id: "content", text: "내용" }, // ← 리스트 맨 끝에 추가!
  ];

  // 페이지 변경 Handler
  const onPageChangeGetApiPageContent = async (page: number, size: number) => {
    return handlePageChange(findBoardMediaNewsByAll, {
      page,
      size,
      sort: sortBy,
    });
  };

  // 검색
  const onSearchApiPageContent = (
    selectValue: StringNumberEmptyType,
    searchValue: StringUndefinedType
  ) => {
    executeSearch(findBoardMediaNewsByAll, selectValue, searchValue, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  };

  useEffect(() => {
    columnDefs[3].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 초기 데이터 호출
    executeSearch(findBoardMediaNewsByAll, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  }, [router]);

  // 정렬 조건 변경 시 재조회
  useEffect(() => {
    if (!sortBy) return;
    executeSearch(findBoardMediaNewsByAll, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  }, [sortBy]);

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"언론보도 등록"}>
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

        {/* 2. 작성일시 */}
        <SearchCalendarBox
          label={{ title: "등록 일자" }}
          selectedPeriod={true} // 기본 고정값
          startAt={startAt}
          endAt={endAt}
          setStartAt={setStartAt}
          setEndAt={setEndAt}
        />
      </SearchContainer>
      <AdminGrid<BoardMediaNewsResponse>
        rowData={boardList ?? []}
        pagination={{ total, limit: DEFAULT_PAGE_SIZE, sortItems: orderItems }}
        onPageChange={onPageChangeGetApiPageContent}
        autoSizing={true}
        columnDefs={columnDefs}
        onSortChange={(sortType) => setSortBy(sortType + ",desc")}
        isCsvDownload={false}
      />
    </>
  );
};

export default NewsSelect;

const columnDefs: ColumnDef<BoardMediaNewsResponse>[] = [
  { field: "no", headerName: "No", width: 100 },
  { field: "subTypeName", headerName: "분류" },
  { field: "subTitle", headerName: "매체" },
  { field: "title", headerName: "제목", cellClass: "link", width: 700 },
  {
    field: "status",
    headerName: "상태",
    cellRenderer: (params: { value: string }): string => {
      return params.value === "ENABLED" ? "공개" : "비공개";
    },
  },
  {
    field: "publishedAt",
    headerName: "작성일시",
    valueFormatter: (params) => {
      return formatDate(params.value, false);
    },
  },
  { field: "hit", headerName: "조회수" },
  {
    field: "createdAt",
    headerName: "등록일시",
    valueFormatter: (params) =>
      new Date(params.value).toLocaleString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
  },
];

export const orderItems = [
  { id: "publishedAt", text: "작성일시" },
  { id: "hit", text: "조회수" },
];

const locationReload = () => {
  if (location) location.reload();
};
