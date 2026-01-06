"use client"; // 클라이언트 컴포넌트로 선언 (Next.js 환경)

import React, { useEffect, useMemo, useState } from "react";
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
import block from "../../../public/img/block.png";
import Image from "next/image";
import SelectBox from "@/components/inputs/Select";
import { CenterInformationSelect } from "@/app/api/service/centerInformationApi";
import { DataType } from "@/components/inputs";
import {
  LawyerCenterMapping,
  LawyerUpdateOrder,
} from "@/app/api/service/lawyerCenterMappingApi";
import PrimaryButton from "../buttons/PrimaryButton";
import { useMessageStore } from "@/store/MessageStore";
import LoadingBar from "@/app/components/search/LoadingBar";
import { useRouter } from "next/navigation";

ModuleRegistry.registerModules([AllCommunityModule]);

interface GridProps<T> {
  rowData: T[]; // Row 데이터로 어떤 형식의 객체 배열도 허용
  columnDefs: ColDef<T>[]; // ColDef 정의, T에 따라 유동적으로 변함
  totalDataSize?: number;
  centerId: number;
  setCenterId: React.Dispatch<React.SetStateAction<number>>;
}

const DefaultGrid = <T extends object>({
  rowData,
  columnDefs,
  totalDataSize,
  centerId,
  setCenterId,
}: GridProps<T>): React.ReactElement => {
  const router = useRouter();
  const [gridApi, setGridApi] = useState<GridApi | null>(null);
  const [selectCenter, setSelectCenter] = useState<DataType[]>([]);
  const { actions: handleMessage } = useMessageStore();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  //현재 테이블표 그대로 데이터 가지고옴
  const getRowDataInCurrentOrder = async () => {
    if (!gridApi) return;

    const rowData: LawyerCenterMapping[] = [];

    const rowCount = gridApi.getDisplayedRowCount();
    for (let i = 0; i < rowCount; i++) {
      const node = gridApi.getDisplayedRowAtIndex(i);
      console.log(node);
      if (node?.data) {
        rowData.push({
          centerId: centerId,
          lawyerId: Number(node.data.id),
          orderNumber: i + 1,
        });
      }
    }

    return LawyerUpdateOrder(rowData, `/lawyer/${centerId}/order`);
  };

  useEffect(() => {
    Promise.all([CenterInformationSelect()]).then(
      ([centerInformationResponse]) => {
        const centerInformation = centerInformationResponse.data;
        setSelectCenter(
          centerInformation.map((item) => ({ id: item.id, text: item.name }))
        );
        setCenterId(centerInformation?.[0]?.id as number);
      }
    );
  }, []);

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

  const changeCenter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCenterId(Number(e.target.value));
  };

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
            <PrimaryButton
              className={
                "w-[9.8rem] h-[3.4rem] bg-[#FCFDFE] border-[0.1rem] rounded-[0.5rem] text-sm font-normal"
              }
              title={"저장"}
              size={"lg"}
              type={"submit"}
              onClick={async (event) => {
                event.preventDefault();
                const confirmed = await new Promise<boolean>((resolve) => {
                  handleMessage.confirm("순서 변경하시겠습니까?", () =>
                    resolve(true)
                  );
                });

                if (confirmed) {
                  setIsLoading(true);
                  try {
                    await getRowDataInCurrentOrder();
                    // router.replace(window.location.pathname);
                    location.reload(); //라우팅 사용시 서버 사이드라 데이터 안가져옴
                  } finally {
                    setIsLoading(false);
                  }
                }
              }}
              // disabled={disabled}
            />
          </div>
        </div>
        <div className={"flex justify-between gap-[2rem]"}>
          <SelectBox
            size={"sm"}
            onChange={changeCenter}
            items={selectCenter}></SelectBox>
        </div>
      </div>

      <div className={"h-[70rem] position-relative"}>
        <LoadingBar
          isLoading={isLoading}
          variant={"dots"}
          size={"lg"}
          text={"순서 변경중"}
          position={"absolute"}
        />
        <AgGridReact
          // rowSelection={rowSelection}
          rowData={rowData || []} // Row 데이터
          columnDefs={columnDefs} // ColDef 정의
          defaultColDef={defaultColDef} // 기본 ColDef 설정
          animateRows={true} // 행 애니메이션 활성화
          rowDragManaged={true} // 페이지네이션과 동시사용 불가
          onFirstDataRendered={(params) => {
            params.api.paginationGoToPage(1);
          }}
          // 스크롤 없이 전체 노출을 위한 설정
          domLayout="autoHeight" // 테이블 내용에 따라 높이 조정
          suppressScrollOnNewData={true} // 새 데이터 로드 시 스크롤 방지
          onGridReady={(params) => {
            setGridApi(params.api);
          }}
          localeText={{
            noRowsToShow: "표시할 데이터가 없습니다.", // 데이터가 없을 때 나오는 메시지
          }}></AgGridReact>
      </div>
    </div>
  );
};

export default DefaultGrid;
