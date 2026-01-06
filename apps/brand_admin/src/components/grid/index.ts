import { DataType } from "@/components/inputs";
import { CellClassParams, ValueFormatterParams } from "ag-grid-community";
import { ReactNode } from "react";

export type SortType = "NAME" | "ORDER" | "GRADE" | "TEST" | "OTHER";

export interface AdminPaginationProps {
  total: number;
  isPending?: boolean;
  limit?: number;
  currentPage?: number;
  countItems?: DataType[];
  children?: ReactNode;
  sortItems?: DataType[] | undefined;
}

export interface AdminPageNationEvent<T> {
  onPageChange?: (pageNumber: number, limit: number) => void;
  onCountChange?: (count: number) => void;
  onSortChange?: (sortType: SortType) => void;
  onRowClick?: (data: T) => void;
}

/**
 * - `field` - object 의 key 값
 * - `colId` - ??
 * - `headerName` - 없으면 키값으로 표기 있을 경우 대체
 * - `width` - column 의 width
 * - `valueFormatter` - 컬럼의 값을 변경하는 callback function
 * - `rowDrag` - row 를 변경하수 있는 옵션 ( 1개의 컬럼만 지정가능 )
 * - `sortable` - 정렬사용 ( default true )
 * - `editable` - 수정여부
 * - `cellClass` - cell 의 클래스 추가
 * ```typescript
 *  // Ex function
 *  cellClass: (params: CellClassParams) => {
 *    params.data: 매핑되어있는 Row 데이터,
 *    params.api: grid 컴포넌트,
 *    params.rowIndex: 행번호,
 *    params.node: Row 컴포넌트
 * }
 *```
 */
export interface ColumnDef<T> {
  field: keyof T | string;
  colId?: string;
  headerName?: string;
  width?: number;
  valueFormatter?: (params: ValueFormatterParams<T>) => string;
  rowDrag?: boolean;
  sortable?: boolean;
  editable?: boolean;
  cellClass?:
    | string
    | string[]
    | ((params: CellClassParams<T>) => string | string[]);

  onCellClicked?: (event: CellClassParams<T>) => void;
  cellRenderer?: string | ((params: CellClassParams<T>) => ReactNode);
  valueGetter?: (params: ValueFormatterParams<T>) => string | number;
}

export interface AdminGridProps<T> {
  rowSelection?: "single" | "multiple";
  rowData: T[]; // Row 데이터로 어떤 형식의 객체 배열도 허용
  columnDefs: ColumnDef<T>[]; // ColDef 정의, T에 따라 유동적으로 변함
  pagination?: Omit<AdminPaginationProps, "isPending">;
  onDelete?: (data: T[]) => void;
  onPageChange?: (pageNumber: number, limit: number) => Promise<T[]>;
  children?: ReactNode;
  autoSizing?: boolean;
  height?: number; // 그리드의 높이
  autoHeight?: boolean; // 그리드의 높이를 자동으로 조정
  /* csv 다운로드 활성화 여부 */
  isCsvDownload?: boolean;
}

export { default as AdminGrid } from "./AdminGrid";
