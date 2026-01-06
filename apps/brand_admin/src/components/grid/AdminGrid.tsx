"use client"; // 클라이언트 컴포넌트로 선언 (Next.js 환경)

import { AgGridReact } from "ag-grid-react";
import React, { useEffect, useState } from "react";
// Theme
import { PaginationArrowGroupIcon, PaginationArrowIcon } from "@/assets/icon";
import { CsvDownloadButton, InfoButton } from "@/components/buttons";
import {
  AdminGridProps,
  AdminPageNationEvent,
  AdminPaginationProps,
  SortType,
} from "@/components/grid/index";
import { copyToClipboard } from "@/lib";
import {
  AllCommunityModule,
  CellKeyDownEvent,
  ColDef,
  GridApi,
  ModuleRegistry,
  RowSelectionOptions,
} from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";
import {
  defaultColDef,
  defaultRowSelection,
  DynamicButtons,
  isPendingClassName,
  MAX_PAGES,
  paginationButtonClassName,
  PaginationHeader,
} from "./adminGridCommon";

ModuleRegistry.registerModules([AllCommunityModule]);

// Client 페이지 나누기
export const getPageData = <T,>(
  data: T[],
  pageNumber: number,
  limit: number
) => {
  return data.slice((pageNumber - 1) * limit, (pageNumber - 1) * limit + limit);
};

const AdminGrid = <T extends object>({
  rowSelection,
  rowData,
  columnDefs,
  onDelete,
  children,
  pagination = {
    total: 0,
    limit: 50,
    currentPage: 1,
    sortItems: [],
  },
  autoSizing = false,
  onPageChange,
  onRowClick,
  onSortChange,
  height = 300,
  autoHeight = true,
  isCsvDownload = true,
}: AdminGridProps<T> & AdminPageNationEvent<T>): React.ReactElement => {
  const [gridApi, setGridApi] = useState<GridApi | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [stateData, setStateData] = useState<{
    data: T[];
    pagination: AdminPaginationProps;
  }>({ data: rowData, pagination });
  const totalPages = Math.ceil(
    stateData.pagination.total / (stateData.pagination.limit || 5)
  );
  const startPage =
    Math.floor(((stateData.pagination.currentPage || 1) - 1) / MAX_PAGES) *
    MAX_PAGES;
  const endPage = Math.min(startPage + MAX_PAGES, totalPages);

  useEffect(() => {
    setStateData((prevState) => ({
      data: getPageData(
        rowData,
        1, // 검색 시에는 항상 첫 페이지
        prevState.pagination.limit || 5
      ),
      pagination: {
        ...prevState.pagination,
        currentPage: 1,
        total: pagination.total || rowData.length,
      },
    }));
  }, [rowData, pagination.total]);

  const handleDelete = () => {
    const selectedData = gridApi?.getSelectedRows() as T[];
    onDelete?.(selectedData);
  };

  const handleCountChange = (count: number) => {
    handlePageChange(1, count);
  };

  const handleSortChange = (sortType: SortType) => {
    onSortChange?.(sortType);
  };

  const handlePageChange = (pageNumber: number, forceLimit?: number) => {
    const newPageNumber =
      pageNumber < 1 ? 1 : pageNumber > totalPages ? totalPages : pageNumber;
    const limit = forceLimit || stateData.pagination.limit || 5;

    const gridData = !onPageChange
      ? getPageData(rowData, newPageNumber, limit)
      : [];

    setStateData({
      data: gridData,
      pagination: {
        ...stateData.pagination,
        currentPage: newPageNumber,
        limit: limit,
      },
    });

    // server page 요청
    if (typeof onPageChange === "function") {
      setIsPending(true);

      onPageChange(newPageNumber - 1, limit)
        .then((data) => {
          setStateData({
            data,
            pagination: {
              ...stateData.pagination,
              limit: limit,
              currentPage: newPageNumber,
            },
          });
        })
        .finally(() => {
          setIsPending(false);
        });
    }
  };

  return (
    <div>
      <PaginationHeader
        limit={stateData.pagination.limit}
        total={stateData.pagination.total}
        isPending={isPending}
        onCountChange={handleCountChange}
        onSortChange={handleSortChange}
        {...(stateData.pagination.sortItems && {
          sortItems: stateData.pagination.sortItems,
        })}>
        {children}
      </PaginationHeader>

      <div style={{ height: autoHeight ? "auto" : height }}>
        <AgGridReact
          rowSelection={
            rowSelection ?? (defaultRowSelection as RowSelectionOptions)
          }
          rowData={stateData.data} // Row 데이터
          columnDefs={columnDefs as ColDef[]} // ColDef 정의
          defaultColDef={defaultColDef} // 기본 ColDef 설정
          animateRows={true} // 행 애니메이션 활성화
          rowDragManaged={true} // 페이지네이션과 동시사용 불가
          domLayout={autoHeight ? "autoHeight" : "normal"} // 테이블 내용에 따라 높이 조정
          onRowClicked={(event) => {
            onRowClick?.(event?.data);
          }}
          onCellKeyDown={(event: CellKeyDownEvent) => {
            const keyEvent = event.event as KeyboardEvent;
            if (keyEvent.ctrlKey && keyEvent.key === "c") {
              copyToClipboard(
                typeof event.value === "object"
                  ? event.value?.name || event.value?.text
                  : event.value
              );
            }
          }}
          onGridReady={(params) => {
            setGridApi(params.api);
            if (autoSizing) params.api.sizeColumnsToFit();
          }}
        />
      </div>

      <div className={"flex items-center gap-[2rem] mt-[1rem]"}>
        <CsvDownloadButton<T>
          data={rowData}
          filename={"test.csv"}
          settings={{ isCsvDownload }}
        />
        {onDelete && (
          <InfoButton
            size={"sm"}
            title={"삭제"}
            onClick={() => handleDelete()}
          />
        )}
      </div>
      <div className={`flex justify-center gap-[.5rem] mt-[1rem]`}>
        <div
          className={`${paginationButtonClassName} rotate-180 ${isPending ? isPendingClassName : ""}`}
          onClick={() => handlePageChange(startPage)}>
          <PaginationArrowGroupIcon />
        </div>
        <div
          className={`${paginationButtonClassName} rotate-180 ${isPending ? isPendingClassName : ""}`}
          onClick={() =>
            handlePageChange((stateData.pagination.currentPage || 1) - 1)
          }>
          <PaginationArrowIcon />
        </div>
        {DynamicButtons(
          stateData.pagination.currentPage || 1,
          startPage,
          endPage,
          isPending,
          handlePageChange
        )}
        <div
          className={`${paginationButtonClassName} ${isPending ? isPendingClassName : ""}`}
          onClick={() =>
            handlePageChange((stateData.pagination.currentPage || 1) + 1)
          }>
          <PaginationArrowIcon />
        </div>
        <div
          className={`${paginationButtonClassName} ${isPending ? isPendingClassName : ""}`}
          onClick={() => handlePageChange(endPage + 1)}>
          <PaginationArrowGroupIcon />
        </div>
      </div>
    </div>
  );
};

export default AdminGrid;
