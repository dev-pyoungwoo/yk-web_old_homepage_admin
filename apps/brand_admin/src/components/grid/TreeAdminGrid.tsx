"use client"; // 클라이언트 컴포넌트로 선언 (Next.js 환경)

import { AgGridReact } from "ag-grid-react";
import React, { MouseEvent, useEffect, useState } from "react";
// Theme
import { PaginationArrowGroupIcon, PaginationArrowIcon } from "@/assets/icon";
import MinusIcon from "@/assets/icon/MinusIcon";
import PlusIcon from "@/assets/icon/PlusIcon";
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

/******************* Tree 구조에 필요한 함수 *******************/
export interface TreeData<T> {
  id: number;
  depth: number;
  isExpanded: boolean;
  hidden?: boolean;
  children?: TreeData<T>[];
}

// 데이터를 초기화하여 `isExpanded`를 추가하는 함수
const initializeRowData = <T extends ExtendType<T>>(
  data: T[],
  depth = 0
): TreeData<T>[] => {
  return data.map(
    (item) =>
      ({
        ...item,
        isExpanded: false, // 초기에는 접힌 상태
        depth, // 현재 노드의 depth 추가
        children: item.children
          ? initializeRowData(item.children, depth + 1)
          : undefined, // 자식 노드의 depth 증가
      }) as TreeData<T>
  );
};

// 데이터를 플랫화
const flattenData = <T,>(
  data: TreeData<T>[],
  isVisible = true,
  parentExpanded = true
) => {
  const flatData = [] as TreeData<T>[];
  data.forEach((item) => {
    flatData.push({
      ...item,
      isExpanded: item.isExpanded ?? false,
      hidden: !isVisible || !parentExpanded, // 부모가 접혀있으면 숨김
    });

    if (item.children) {
      flatData.push(...flattenData(item.children, item.isExpanded, isVisible));
    }
  });
  return flatData;
};

// Client 페이지 나누기
const getTreePageData = <T extends ExtendType<T>>(
  data: T[],
  pageNumber: number,
  limit: number
) => {
  return getConvertTreeData(
    data.slice((pageNumber - 1) * limit, (pageNumber - 1) * limit + limit)
  );
};

const getConvertTreeData = <T extends ExtendType<T>>(data: T[]) => {
  return initializeRowData(data);
};

type ExtendType<T> = {
  id: number | string;
  children?: T[];
};

type NonObjectKeys<T> = Extract<
  keyof T,
  {
    [K in keyof T]: T[K] extends object | undefined ? never : K;
  }[keyof T]
>;

const TreeAdminGrid = <T extends ExtendType<T>>({
  rowSelection,
  rowData,
  columnDefs,
  onDelete,
  children,
  pagination = {
    total: 0,
    limit: 50,
    currentPage: 1,
  },
  collapseField,
  autoSizing = false,
  onPageChange,
  onRowClick,
  onSortChange,
}: AdminGridProps<T> &
  AdminPageNationEvent<T> & {
    collapseField: NonObjectKeys<T>;
  }): React.ReactElement => {
  const keyProps = collapseField as keyof TreeData<T>;
  const [gridApi, setGridApi] = useState<GridApi | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [parentData, setParentData] = useState<{
    data: TreeData<T>[];
    pagination: AdminPaginationProps;
  }>(() => ({
    data: getTreePageData(
      rowData,
      pagination?.currentPage || 1,
      pagination?.limit || 5
    ),
    pagination,
  }));
  const totalPages = Math.ceil(
    parentData.pagination.total / (parentData.pagination.limit || 5)
  );
  const startPage =
    Math.floor(((parentData.pagination.currentPage || 1) - 1) / MAX_PAGES) *
    MAX_PAGES;
  const endPage = Math.min(startPage + MAX_PAGES, totalPages);
  const childData = flattenData(parentData.data);

  useEffect(() => {
    const findColumnDef = columnDefs.find((def) => def.field === collapseField);

    if (findColumnDef && !findColumnDef.cellRenderer) {
      findColumnDef.cellRenderer = "treeCellRenderer";
    }

    setParentData((prevState) => ({
      data: getTreePageData(
        rowData,
        prevState.pagination.currentPage || 1,
        prevState.pagination.limit || 5
      ),
      pagination: {
        ...prevState.pagination,
        currentPage: 1,
        total: pagination.total || rowData.length,
      },
    }));
  }, [rowData, pagination.total, columnDefs, collapseField]);

  // 삭제 버튼 클릭 이벤트
  const handleDelete = () => {
    const selectedData = gridApi?.getSelectedRows() as T[];
    onDelete?.(selectedData);
  };

  // 페이지 카운트 변경 이벤트
  const handleCountChange = (count: number) => {
    handlePageChange(1, count);
  };

  // Sort 변경 이벤트
  const handleSortChange = (sortType: SortType) => {
    onSortChange?.(sortType);
  };

  // 페이지 변경 이벤트
  const handlePageChange = (pageNumber: number, forceLimit?: number) => {
    const newPageNumber =
      pageNumber < 1 ? 1 : pageNumber > totalPages ? totalPages : pageNumber;
    const limit = forceLimit || parentData.pagination.limit || 5;

    const gridData = !onPageChange
      ? getTreePageData(rowData, newPageNumber, limit)
      : [];

    setParentData({
      data: gridData,
      pagination: {
        ...parentData.pagination,
        currentPage: newPageNumber,
        limit: limit,
      },
    });

    // server page 요청
    if (typeof onPageChange === "function") {
      setIsPending(true);

      onPageChange(newPageNumber - 1, limit)
        .then((data) => {
          setParentData({
            data: getConvertTreeData(data),
            pagination: {
              ...parentData.pagination,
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

  // 트리 셀 렌더러 - 데이터 캡쳐
  const treeCellRenderer = <T,>(params: { data: TreeData<T> }) => {
    const { data } = params;

    const hasChildren = data.children && data.children.length > 0;

    /*** 해당 함수 실행시 스코프에 해당하는 data 를 찾음 (캡쳐된 데이터) ***/
    const toggleExpand = (e: MouseEvent) => {
      e.stopPropagation();

      // `isExpanded`를 토글하면서 상태를 업데이트
      const toggleExpandRecursive = <T,>(
        item: TreeData<T>,
        id: number
      ): TreeData<T> => {
        if (item.id === id) {
          return { ...item, isExpanded: !item.isExpanded }; // 확장/접기 상태를 토글
        } else if (item.children) {
          const newChildStates = item.children.map((child) =>
            toggleExpandRecursive(child, id)
          );

          return { ...item, children: newChildStates };
        }
        return { ...item };
      };

      /*** 이전 상태데이터를 루프 돌면서 캡쳐된 data.id를 찾아서 isExpanded 토글 처리 ***/
      setParentData((prevState) => ({
        ...prevState,
        data: prevState.data.map((item) =>
          toggleExpandRecursive(item, data.id)
        ),
      }));
    };

    return (
      <div
        onClick={toggleExpand}
        className={`flex items-center gap-2 ${hasChildren && "cursor-pointer"}`}>
        {Array.from({ length: data.depth + 1 || 0 }).map((_, i) => {
          if (hasChildren && i === data.depth) {
            if (data.isExpanded) {
              return <MinusIcon key={i} width={16} height={16} color={"red"} />;
            }
            return <PlusIcon key={i} width={16} height={16} color={"red"} />;
          }
          return <div key={i} className={`w-[16px] h-[16px]`}></div>;
        })}
        <div>{data[keyProps] + ""}</div>
      </div>
    );
  };

  return (
    <div>
      <PaginationHeader
        limit={parentData.pagination.limit}
        total={parentData.pagination.total}
        isPending={isPending}
        onCountChange={handleCountChange}
        onSortChange={handleSortChange}>
        {children}
      </PaginationHeader>

      <div>
        <AgGridReact
          rowSelection={
            rowSelection ?? (defaultRowSelection as RowSelectionOptions)
          }
          rowData={childData.filter((item) => !item.hidden)} // Row 데이터
          columnDefs={columnDefs as ColDef[]} // ColDef 정의
          defaultColDef={defaultColDef} // 기본 ColDef 설정
          animateRows={true} // 행 애니메이션 활성화
          rowDragManaged={true} // 페이지네이션과 동시사용 불가
          domLayout="autoHeight" // 테이블 내용에 따라 높이 조정
          components={{ treeCellRenderer }}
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
        <CsvDownloadButton<T> data={rowData} filename={"test.csv"} />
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
            handlePageChange((parentData.pagination.currentPage || 1) - 1)
          }>
          <PaginationArrowIcon />
        </div>
        {DynamicButtons(
          parentData.pagination.currentPage || 1,
          startPage,
          endPage,
          isPending,
          handlePageChange
        )}
        <div
          className={`${paginationButtonClassName} ${isPending ? isPendingClassName : ""}`}
          onClick={() =>
            handlePageChange((parentData.pagination.currentPage || 1) + 1)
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

export default TreeAdminGrid;
