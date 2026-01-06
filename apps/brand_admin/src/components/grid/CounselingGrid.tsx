"use client"; // 클라이언트 컴포넌트로 선언 (Next.js 환경)

import React, { useMemo, useEffect, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { ColDef, RowSelectionOptions, GridApi } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";

// Theme
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import block from "../../../public/img/block.png";
import Image from "next/image";
import Button from "@/components/buttons/Button";
import SelectBox from "@/components/inputs/Select";
import CsvDownloadButton from "@/components/buttons/CsvDownloadButton";
import InfoButton from "@/components/buttons/InfoButton";

ModuleRegistry.registerModules([AllCommunityModule]);

interface GridProps<T> {
  rowData: T[]; // Row 데이터로 어떤 형식의 객체 배열도 허용
  columnDefs: ColDef<T>[]; // ColDef 정의, T에 따라 유동적으로 변함
  rowSize: number;
  setRowSize: React.Dispatch<React.SetStateAction<number>>;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  totalDataSize?: number;
}

const CounselingGrid = <T extends object>({
  rowData,
  columnDefs,
  rowSize,
  setRowSize,
  currentPage,
  setCurrentPage,
  totalDataSize,
}: GridProps<T>): React.ReactElement => {
  const [dataList, setDataList] = useState<T[]>(rowData);
  const [gridApi, setGridApi] = useState<GridApi | null>(null);

  //TODO 삭제기능 만들어야됨
  const getSelectedRowData = () => {
    const selectedData = gridApi?.getSelectedRows();
    console.log(selectedData);
  };

  useEffect(() => {
    setDataList(
      rowData.slice(
        (currentPage - 1) * rowSize,
        (currentPage - 1) * rowSize + rowSize
      )
    );
  }, [rowData, currentPage, rowSize]);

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

  const selectPageSize = (e: React.ChangeEvent<HTMLSelectElement>) => {
    //TODO 필터링된 데이터가 하나만 존재 할경우 5,10,20 보기 클릭시 사라지는 현상 작업 필요
    setRowSize(Number(e.target.value));
    setDataList(
      rowData.slice(
        Math.floor(currentPage / rowData.length),
        Number(e.target.value)
      )
    ); // 현재 페이지 데이터 계산
    setCurrentPage(1);
  };

  const selectRowSizeItems = [
    { id: 5, text: "5개씩 보기" },
    { id: 10, text: "10개씩 보기" },
    { id: 20, text: "20개씩 보기" },
    { id: 30, text: "30개씩 보기" },
    { id: 40, text: "40개씩 보기" },
    { id: 50, text: "50개씩 보기" },
  ];

  const selectOrderByItems = [
    { id: 10, text: "이름순 정렬" },
    { id: 20, text: "순서 정렬" },
    { id: 30, text: "기수 정렬" },
    { id: 40, text: "변호사 시험 정렬" },
    { id: 50, text: "기타 정렬" },
  ];

  return (
    <div>
      <div className={"flex justify-between items-center mb-[1rem]"}>
        <div className={"flex justify-between"}>
          <div className={"flex justify-between items-center border-b-red-600"}>
            <Image src={block} alt="block" className="w-[0.4rem] h-[1.6rem]" />
            <span className={"text-[1.8rem] ml-[1rem]"}>
              전체 {totalDataSize}건
            </span>
          </div>
          <div className={"ml-[2rem]"}>
            <Button
              title={"순서변경"}
              handleClick={() => {
                location.href = "/lawyer/order";
              }}
              // onClick={() => {
              //   location.href = "/lawyer/order";
              // }}
              className={
                "w-[9.8rem] h-[3.4rem] bg-[#FCFDFE] border-[0.1rem] rounded-[0.5rem] text-sm font-normal"
              }></Button>
          </div>
        </div>
        <div className={"flex justify-between gap-[2rem]"}>
          <SelectBox
            size={"sm"}
            onChange={selectPageSize}
            items={selectRowSizeItems}></SelectBox>
          <SelectBox
            size={"sm"}
            onChange={selectPageSize}
            items={selectOrderByItems}></SelectBox>
        </div>
      </div>

      <AgGridReact
        rowSelection={rowSelection}
        rowData={dataList || []} // Row 데이터
        columnDefs={columnDefs} // ColDef 정의
        defaultColDef={defaultColDef} // 기본 ColDef 설정
        animateRows={true} // 행 애니메이션 활성화
        rowDragManaged={true} // 페이지네이션과 동시사용 불가
        onFirstDataRendered={(params) => {
          params.api.paginationGoToPage(1);
        }}
        domLayout="autoHeight" // 테이블 내용에 따라 높이 조정
        onGridReady={(params) => {
          setGridApi(params.api);
        }}
        localeText={{
          noRowsToShow: "표시할 데이터가 없습니다.", // 데이터가 없을 때 나오는 메시지
        }}
      />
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

export default CounselingGrid;
