"use client"; // 클라이언트 컴포넌트로 선언 (Next.js 환경)

import React, { useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
// Theme
import {
  AllCommunityModule,
  ColDef,
  GridApi,
  ModuleRegistry,
  RowSelectionOptions,
} from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";
import CsvDownloadButton from "@/components/buttons/CsvDownloadButton";
import InfoButton from "@/components/buttons/InfoButton";
import { ColumnDef } from "@/components/grid/index";
import Button from "../buttons/Button";
import Image from "next/image";
import PrevGroupBtnSvg from "../../../public/icon/pagenation-prev-group.svg";
import PrevBtnSvg from "../../../public/icon/pagenation-prev.svg";
import NextBtnSvg from "../../../public/icon/pagenation-next.svg";
import NextGroupBtnSvg from "../../../public/icon/pagenation-next-group.svg";

ModuleRegistry.registerModules([AllCommunityModule]);

interface GridProps<T> {
  rowData: T[]; // Row 데이터로 어떤 형식의 객체 배열도 허용
  columnDefs: ColumnDef<T>[]; // ColDef 정의, T에 따라 유동적으로 변함
  pagination: {
    page: number;
    size: number;
    total: number;
  };
  queryString: string;
  onPageChange: (newPage: number, pageSize: number) => void;
}

const ServerSideGrid = <T extends object>({
  rowData,
  columnDefs,
  pagination,
  queryString,
  onPageChange,
}: GridProps<T>): React.ReactElement => {
  const [gridApi, setGridApi] = useState<GridApi | null>(null);
  const { page, size, total } = pagination;

  const maxPageNumbersToShow = 5; // 전체 페이지 번호 최대 노출 구간
  const totalPages = Math.ceil(total / size); // 전체 페이지 수 계산
  const currentChunk = Math.floor(page / maxPageNumbersToShow); // 현재 페이지가 속한 구간(Chunk) 계산
  const startPage = currentChunk * maxPageNumbersToShow; // 구간의 시작 페이지
  const endPage = Math.min(startPage + maxPageNumbersToShow, totalPages); // 구간의 마지막 페이지

  // 이전 페이지로 이동
  const handlePrevious = () => {
    if (page > 0) {
      const targetPage = page - 1; // 현재 페이지에서 -1
      onPageChange(targetPage, size);
    }
  };

  // 이전 구간 이동
  const handlePreviousPage = () => {
    if (page > 0) {
      // 이전 구간의 마지막 페이지로 계산
      const targetPage = Math.max(startPage - 1, 0);
      onPageChange(targetPage, size);
    }
  };

  // 다음 페이지로 이동
  const handleNext = () => {
    if (page < totalPages - 1) {
      const targetPage = page + 1; // 현재 페이지에서 +1
      onPageChange(targetPage, size);
    }
  };

  // 다음 구간 이동
  const handleNextPage = () => {
    if (page < totalPages - 1) {
      // 다음 구간의 첫 번째 페이지로 계산
      const targetPage = Math.min(endPage, totalPages - 1);
      onPageChange(targetPage, size);
    }
  };

  // 특정 페이지로 이동
  const handlePageClick = (pageNumber: number) => {
    if (pageNumber >= 0 && pageNumber < totalPages) {
      onPageChange(pageNumber, size);
    }
  };

  // 페이지 번호 버튼 렌더링
  const renderPageNumbers = () => {
    const pageNumbers = [];

    for (let i = startPage; i < endPage; i++) {
      pageNumbers.push(
        <Button
          key={i}
          className={`${page === i ? "border border-primary" : "border-none"}`}
          title={(i + 1).toString()}
          isDisabled={false}
          handleClick={() => handlePageClick(i)}
        />
      );
    }

    return pageNumbers;
  };

  //TODO 삭제기능 만들어야됨
  const getSelectedRowData = () => {
    const selectedData = gridApi?.getSelectedRows();
    console.log(selectedData);
  };

  const defaultColDef = {
    // 그리드 기본 옵션 정의
    resizable: true, // 열 크기 조정 가능
    sortable: true, // 정렬 가능
  };

  const rowSelection = useMemo<
    // 멀티 행 데이터 체크 박스 선택 하게 해주는 옵션 (그리드)
    RowSelectionOptions | "single" | "multiple"
  >(() => {
    return {
      mode: "multiRow",
      checkboxes: true,
      headerCheckbox: true,
    };
  }, []);

  return (
    <div>
      <AgGridReact
        rowSelection={rowSelection}
        rowData={rowData || []} // Row 데이터
        columnDefs={columnDefs as ColDef[]} // ColDef 정의
        defaultColDef={defaultColDef} // 기본 ColDef 설정
        animateRows={true} // 행 애니메이션 활성화
        rowDragManaged={true} // 페이지네이션과 동시사용 불가
        onFirstDataRendered={(params) => {
          params.api.paginationGoToPage(1);
        }}
        domLayout="autoHeight" // 테이블 내용에 따라 높이 조정
        onGridReady={(params) => {
          setGridApi(params.api);

          // 컬럼 자동 너비 적용
          params.api.sizeColumnsToFit(); // 화면에 맞게 컬럼 크기 조정
        }}
        localeText={{
          noRowsToShow: "표시할 데이터가 없습니다.", // 데이터가 없을 때 나오는 메시지
        }}
      />

      {
        /* 페이지 번호 */
        <div className={"flex justify-center gap-[0.5rem]"}>
          <button onClick={handlePreviousPage}>
            <Image
              src={PrevGroupBtnSvg}
              alt={"PrevGroupBtnSvg"}
              className={"w-[3.3rem] h-[3.2rem]"}
            />
          </button>
          <button onClick={handlePrevious}>
            <Image
              src={PrevBtnSvg}
              alt={"PrevBtnSvg"}
              className={"w-[3.3rem] h-[3.2rem]"}
            />
          </button>
          {renderPageNumbers()}
          <button onClick={handleNext}>
            <Image
              src={NextBtnSvg}
              alt={"NextBtnSvg"}
              className={"w-[3.3rem] h-[3.2rem]"}
            />
          </button>
          <button onClick={handleNextPage}>
            <Image
              src={NextGroupBtnSvg}
              alt={"NextGroupBtnSvg"}
              className={"w-[3.3rem] h-[3.2rem]"}
            />
          </button>
        </div>
      }

      <div className={"flex items-center gap-[2rem] mt-[1rem]"}>
        <CsvDownloadButton<T> data={rowData} filename={"test.csv"} />
        {
          <InfoButton
            className={"border-[#DA1E28] text-[#DA1E28] font-weight-[400]"}
            size={"sm"}
            title={"삭제하기"}
            onClick={() => getSelectedRowData()}
          />
        }
      </div>
    </div>
  );
};

export default ServerSideGrid;
