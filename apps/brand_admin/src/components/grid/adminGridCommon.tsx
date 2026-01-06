import React from "react";
import {
  AdminPageNationEvent,
  AdminPaginationProps,
  SortType,
} from "@/components/grid/index";
import { Select } from "@/components/inputs";

// 그리드 공용 Default 변수
export const MAX_PAGES = 10;
export const paginationButtonClassName = "hover:cursor-pointer";
export const isPendingClassName = "pointer-events-none opacity-50";

// ag-grid 기본 column def
export const defaultColDef = {
  resizable: true, // 열 크기 조정 가능
  sortable: true, // 정렬 가능
};

// ag-grid 기본 row selection
export const defaultRowSelection = {
  mode: "multiRow",
  checkboxes: true,
  headerCheckbox: true,
};

// 페이지 Limit ( Offset )
export const defaultLimitItems = [
  { id: 5, text: "5개씩 보기" },
  { id: 10, text: "10개씩 보기" },
  { id: 20, text: "20개씩 보기" },
  { id: 30, text: "30개씩 보기" },
  { id: 40, text: "40개씩 보기" },
  { id: 50, text: "50개씩 보기" },
];

// 페이지 정렬 아이템
export const orderItems = [
  { id: "NAME", text: "이름순 정렬" },
  { id: "ORDER", text: "순서 정렬" },
  { id: "GRADE", text: "기수 정렬" },
  { id: "TEST", text: "변호사 시험 정렬" },
  { id: "OTHER", text: "기타 정렬" },
];

// 페이지 헤더
export const PaginationHeader = <T,>({
  total,
  limit,
  isPending = false,
  countItems = defaultLimitItems,
  sortItems = orderItems,
  onCountChange,
  onSortChange,
  children,
}: Omit<AdminPaginationProps, "currentPage"> &
  Omit<AdminPageNationEvent<T>, "onPageChange">) => {
  return (
    <div className={"flex justify-between items-center mb-[1rem]"}>
      <div className={"flex justify-between"}>
        <div className={"flex justify-between items-center border-b-red-600"}>
          {/*<Image src={block} alt="block" className="w-[0.4rem] h-[1.6rem]" />*/}
          <span className={"text-[1.8rem] ml-[1rem]"}>전체 {total}건</span>
        </div>
        <div className={"ml-[2rem]"}>{children}</div>
      </div>
      <div className={"flex justify-between gap-[2rem]"}>
        <Select
          size={"sm"}
          defaultValue={limit}
          disabled={isPending}
          onChange={(e) => onCountChange?.(Number(e.target.value))}
          items={countItems}></Select>
        {sortItems?.length > 0 && (
          <Select
            size={"sm"}
            disabled={isPending}
            onChange={(e) => onSortChange?.(e.target.value as SortType)}
            items={sortItems}
          />
        )}
      </div>
    </div>
  );
};

// 가변 페이징 버튼
export const DynamicButtons = (
  currentPage: number,
  startPage: number,
  endPage: number,
  isPending: boolean,
  onPageChange: (pageNumber: number) => void
) => {
  return new Array<number>(endPage - startPage)
    .fill(startPage)
    .map((startPageNumber, i) => (
      <button
        key={startPageNumber + i + 1}
        className={`px-[1.25rem] py-[.5rem] rounded text-body4-regular disabled:opacity-50 ${currentPage === startPageNumber + i + 1 ? "border border-primary text-primary" : "border-none"}`}
        disabled={isPending}
        onClick={() => onPageChange(startPageNumber + i + 1)}>
        {(startPageNumber + i + 1).toString()}
      </button>
    ));
};
