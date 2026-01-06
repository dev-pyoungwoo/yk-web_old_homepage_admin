"use client";

import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "@/../public/icon/circle-plus-primary.svg";
import SearchContainer from "@/components/layout/SearchContainer";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AdminGrid, ColumnDef } from "@/components/grid";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import {
  CenterInformationSelect,
  CenterInformationResponseDTO,
  CenterInformationDelete,
} from "@/app/api/service/centerInformationApi";
import { usePathname, useRouter } from "next/navigation";
import { useMessageStore } from "@/store/MessageStore";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";

// 테이블 필드
const columnDefs: ColumnDef<CenterInformationResponseDTO>[] = [
  { field: "orderNumber", headerName: "순서", width: 80 },
  {
    field: "name",
    headerName: "센터명",
    cellClass: "text-primary-500 hover:underline cursor-pointer",
    width: 200,
  },
  {
    field: "description",
    headerName: "설명",
    width: 300,
  },
  {
    field: "domainLink",
    headerName: "도메인 URL",
    width: 250,
  },
  {
    field: "status",
    headerName: "상태",
    width: 100,
  },
];

const CenterInformationList = () => {
  const { actions } = useMessageStore();
  const router = useRouter();
  const pathname = usePathname();
  const checkBoxBundleRef = useRef<{ getState: () => undefined } | null>(null);
  const [initData, setInitData] = useState<CenterInformationResponseDTO[]>([]);
  const [checkboxOptions, setCheckboxOptions] = useState<
    CheckBoxBundleProps["initOptions"]
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    columnDefs[1].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 데이터 호출
    loadData();
  }, []);

  // 컴포넌트 마운트 시 데이터 가져오기
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 체크박스 옵션 가져오기
        const checkboxResponse = await CommonCodeFindByGroupCode([
          "USE_STATUS",
        ]);

        setCheckboxOptions(checkboxResponse.data || {});
      } catch (error) {
        console.log("데이터를 가져오는 중 오류가 발생했습니다:", error);
        actions.alert("데이터를 불러오는데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [actions]);

  // 데이터 로드
  const loadData = async () => {
    try {
      const res = await CenterInformationSelect();
      setInitData(res.data || []);
    } catch (error) {
      console.error("센터 정보 조회 실패:", error);
      actions.alert("센터 정보를 불러오는데 실패했습니다.");
    }
  };

  // DELETE API
  const handleDelete = useCallback(
    async (data: { id: number }[]) => {
      const seqList = data.map((item) => item.id);
      if (!seqList.length) return;

      // 삭제 확인 후 API 호출
      actions.confirm("삭제 하시겠습니까?", async () => {
        try {
          const res = (await CenterInformationDelete(seqList)) as {
            code: number;
          };
          if (res.code === 204) {
            actions.alert("삭제되었습니다.");
            loadData(); // 데이터 갱신
          }
        } catch (error) {
          console.error("삭제 실패:", error);
          actions.alert("삭제에 실패했습니다.");
        }
      });
    },
    [actions]
  );

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"센터 정보 관리"}>
        <Link href={`${pathname}/insert`}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <LoadingBar
        isLoading={isLoading}
        variant={"wave"}
        size={"lg"}
        color={"success"}
        position={"fixed"}
        backdrop={true}
        text={"데이터를 불러오는 중입니다."}
      />

      {/* 검색 및 필터 */}
      <SearchContainer
        searchOnClick={(fieldName, searchValue) => {
          console.log(fieldName, searchValue);
        }}
        resetOnClick={() => loadData()}>
        {/* 체크박스 */}
        {Object.keys(checkboxOptions).length > 0 && (
          <SearchCheckBoxBundle
            ref={checkBoxBundleRef}
            initOptions={checkboxOptions}
          />
        )}
      </SearchContainer>

      {/* 센터 정보 데이터 테이블 */}
      <div>
        <AdminGrid<CenterInformationResponseDTO>
          rowData={initData ?? []}
          columnDefs={columnDefs}
          autoSizing={true}
          onDelete={(data) =>
            handleDelete(data as { id: number }[])
          }></AdminGrid>
      </div>
    </>
  );
};

export default CenterInformationList;
