"use client";

import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import InfoButton from "@/components/buttons/InfoButton";
import primary_plus from "@/../public/icon/circle-plus-primary.svg";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  findWebsiteInformationByAll,
  ResponseWebsiteInformation,
  websiteInfoDelete,
} from "@/app/api/service/websiteinformationApi";
import { DataType } from "@/components/inputs";
import SearchContainer from "@/components/layout/SearchContainer";
import { AdminGrid, ColumnDef } from "@/components/grid";
import { usePathname, useRouter } from "next/navigation";
import { useMessageStore } from "@/store/MessageStore";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";
import { formatDate } from "@/lib";

// 테이블 필드
const columnDefs: ColumnDef<ResponseWebsiteInformation>[] = [
  {
    field: "title",
    headerName: "제목",
    cellClass: "text-primary-500 hover:underline cursor-pointer",
  },
  { field: "description", headerName: "설명" },
  { field: "mainPhone", headerName: "대표번호" },
  {
    field: "createdAt",
    headerName: "등록일",
    valueFormatter: (params) => {
      return formatDate(params.value, true);
    },
  },
  { field: "status", headerName: "상태" },
];

const getDynamicFields = (
  columnDefs: ColumnDef<ResponseWebsiteInformation>[],
  filterFields: string // 검색어 필터 필드 (전체 부분)
) => {
  const dynamicFields = columnDefs
    .filter((item) => filterFields.includes(item.field))
    .map((item) => ({
      id: item.field,
      text: item.headerName,
    }));

  // "전체" 필드를 맨 앞에 추가
  return [{ id: filterFields, text: "전체", checked: true }, ...dynamicFields];
};

/**
 * 페이지 이동
 * @param page
 * @param size
 */
const onPageChangeGetApiPageContent = async (page: number, size: number) => {
  const res = await findWebsiteInformationByAll(page, size);
  return res.data.content || [];
};

const WebsiteInfoSelect = () => {
  const { actions } = useMessageStore();
  const router = useRouter();
  const pathname = usePathname();
  const checkBoxBundleRef = useRef<{
    getState: () => Record<string, (string | number)[]>;
  } | null>(null);
  const [dynamicFields] = useState<DataType[]>(
    () =>
      getDynamicFields(columnDefs, "title|description|mainPhone") as DataType[]
  );
  const [total, setTotal] = useState<number>(0);
  const [initData, setInitData] = useState<ResponseWebsiteInformation[]>();
  const [checkboxOptions, setCheckboxOptions] = useState<
    CheckBoxBundleProps["initOptions"]
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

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

  useEffect(() => {
    columnDefs[0].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };

    // 데이터 호출
    findWebsiteInformationByAll(0, 5).then((res) => {
      setInitData(res.data.content || []);
      setTotal(res.data?.totalElements || 0);
    });
  }, []);

  // DELETE API
  const handleDelete = useCallback(
    async (data: { id: number }[]) => {
      const seqList = data.map((item) => item.id);
      if (!seqList.length) return;

      // 삭제 확인 후 API 호출
      actions.confirm("삭제 하시겠습니까?", async () => {
        const res = await websiteInfoDelete(seqList); // API 호출
        if (res.code === 204) {
          location.reload(); // 데이터 갱신
        }
      });
    },
    [actions]
  );

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"홈페이지 관리"}>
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
        data={dynamicFields}
        searchOnClick={(fieldName, searchValue) => {
          // TODO 검색 구현 필요
          console.log(fieldName, searchValue);
          // handleFilter(fieldName, searchValue);
        }}
        resetOnClick={() => location.reload()}>
        {/* 1. 체크 박스 */}
        {Object.keys(checkboxOptions).length > 0 && (
          <SearchCheckBoxBundle
            ref={checkBoxBundleRef}
            initOptions={checkboxOptions}
          />
        )}
      </SearchContainer>

      {/* 홈페이지 정보 데이터 테이블 */}
      <div>
        <AdminGrid<ResponseWebsiteInformation>
          rowData={initData ?? []}
          pagination={{ total }}
          columnDefs={columnDefs}
          autoSizing={true}
          onPageChange={onPageChangeGetApiPageContent}
          onDelete={(data) =>
            handleDelete(data as { id: number }[])
          }></AdminGrid>
      </div>
    </>
  );
};

export default WebsiteInfoSelect;
