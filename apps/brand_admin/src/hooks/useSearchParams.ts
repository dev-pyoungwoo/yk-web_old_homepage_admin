import { useRef, useState } from "react";
import { DataType } from "@/components/inputs";
import { ColumnDef } from "@/components/grid";
import { PagingOptions } from "@/app/api/types";

type StringUndefinedType = string | undefined;
type StringNumberEmptyType = StringUndefinedType | number | null;

export type CheckBoxRefType = {
  getState: () => Record<string, (string | number)[]>;
} | null;

export type SearchParamsType = {
  states?: (string | number)[];
  selectColumn?: StringNumberEmptyType;
  keyword?: StringUndefinedType;
  startAt?: Date | undefined;
  endAt?: Date | undefined;
  categoryDepth1?: string | undefined;
  categoryDepth2?: string | undefined;
  [key: string]: unknown; // 추가 파라미터를 위한 인덱스 시그니처
};

export type SearchApiFunction<T> = (
  paging: PagingOptions,
  params?: SearchParamsType
) => Promise<{
  data?: {
    content: T[];
    totalElements: number;
  };
}>;

// key에 symbol이 없는 타입만 허용하는 제약 추가
type NoSymbolKeys<T> = keyof T extends string | number ? T : never;

// 검색어 필터 생성 유틸리티 함수
export const getDynamicFields = <T>(
  columnDefs: Array<ColumnDef<NoSymbolKeys<T>>>,
  filterFields: string
): DataType[] => {
  const dynamicFields: DataType[] = columnDefs
    .filter((item) => filterFields.includes(item.field as string))
    .map((item) => ({
      id: String(item.field), // 문자열로 확실하게 변환
      text: item.headerName,
    }));

  // 2025 0805 전체 삭제
  // return [{ id: filterFields, text: "전체", checked: true }, ...dynamicFields];
  return [{ id: "", text: "선택", checked: true }, ...dynamicFields];
};

const today = new Date();
const lastMonth = new Date(today);
lastMonth.setMonth(lastMonth.getMonth() - 1);

export function useSearchParams<T>() {
  // 검색 관련 상태들
  const [currentSelectValue, setCurrentSelectValue] =
    useState<StringNumberEmptyType>(null);
  const [currentKeyword, setCurrentKeyword] =
    useState<StringUndefinedType>(undefined);
  const [startAt, setStartAt] = useState<Date | undefined>(undefined);
  const [endAt, setEndAt] = useState<Date | undefined>(undefined);
  const [categoryDepth1, setCategoryDepth1] = useState<string | undefined>();
  const [categoryDepth2, setCategoryDepth2] = useState<string | undefined>();
  const [branchId, setBranchId] = useState<number | undefined>();
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);

  const checkBoxBundleRef = useRef<CheckBoxRefType>(null);

  // 검색 파라미터 가져오기
  const getSearchParams = (
    selectValue?: StringNumberEmptyType,
    searchValue?: StringUndefinedType
  ): SearchParamsType => {
    return {
      subType: checkBoxBundleRef.current?.getState()?.BOARD_TYPE_2 ?? null,
      states: checkBoxBundleRef.current?.getState()?.USE_STATUS,
      selectColumn: selectValue ?? currentSelectValue,
      keyword: searchValue ?? currentKeyword,
      startAt,
      endAt,
      categoryDepth1,
      categoryDepth2,
      branchId,
    };
  };

  // 업무분야 카테고리 변경 핸들러
  const handleCategoryChange = (depth1: string, depth2: string) => {
    setCategoryDepth1(depth1);
    setCategoryDepth2(depth2);
  };

  // 검색 실행 함수
  const executeSearch = async (
    apiFunction: SearchApiFunction<T>,
    selectValue: StringNumberEmptyType,
    searchValue: StringUndefinedType,
    paging: PagingOptions
  ) => {
    // 검색 값 저장
    setCurrentSelectValue(selectValue);
    setCurrentKeyword(searchValue);

    const searchParams = getSearchParams(selectValue, searchValue);

    const res = await apiFunction(paging, searchParams);
    const content = res.data?.content || [];

    setData(content);
    setTotal(res.data?.totalElements || 0);
  };

  // 페이지 변경 함수
  const handlePageChange = async (
    apiFunction: SearchApiFunction<T>,
    paging: PagingOptions
  ) => {
    const searchParams = getSearchParams();
    const res = await apiFunction(paging, searchParams);
    return res.data?.content || [];
  };

  // 모든 상태와 함수 반환
  return {
    // 상태
    currentSelectValue,
    currentKeyword,
    startAt,
    endAt,
    categoryDepth1,
    categoryDepth2,
    data,
    total,
    checkBoxBundleRef,
    branchId,

    // 상태 설정 함수
    setStartAt,
    setEndAt,
    setCategoryDepth1,
    setCategoryDepth2,
    setData,
    setTotal,
    setBranchId,

    // 유틸리티 함수
    getSearchParams,
    handleCategoryChange,
    executeSearch,
    handlePageChange,
  };
}
