"use client";

import TitleBox from "../../../components/box/TitleBox";
import Link from "next/link";
import InfoButton from "../../../components/buttons/InfoButton";
import primary_plus from "../../../../public/icon/circle-plus-primary.svg";
import React, { useCallback, useEffect, useRef, useState } from "react";
import SearchContainer from "@/components/layout/SearchContainer";
import SearchCalendarBox from "@/components/search/SearchCalendarBox";
import { useMessageStore } from "@/store/MessageStore";
import { DataType } from "@/components/inputs";
import { ColumnDef } from "@/components/grid";
import {
  BannerDelete,
  BannerSelect,
  ResultBanner,
} from "@/app/api/service/bannerApi";
import AdminGrid from "../../../components/grid/AdminGrid";
import { usePathname, useRouter } from "next/navigation";
import { ArrayUtils, formatDate, isDateInRange } from "@/lib";
import SearchCheckBoxBundle, {
  CheckBoxBundleProps,
} from "@/app/components/search/SearchCheckBoxBundle";
import { ServiceResponse } from "@/app/api/types";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";

// 테이블 필드
const columnDefs: ColumnDef<CustomBannerWithCenter>[] = [
  { field: "orderNumber", headerName: "No" }, // 순서
  { field: "center", headerName: "센터", rowDrag: true },
  {
    field: "title",
    headerName: "제목",
    cellClass: "text-primary-500 hover:underline cursor-pointer",
  },
  {
    field: "startAt",
    headerName: "노출 시작일시",
    valueFormatter: (params) => {
      return formatDate(params.value, true);
    },
  },
  {
    field: "endAt",
    headerName: "노출 종료일시",
    valueFormatter: (params) => {
      return formatDate(params.value, true);
    },
  },
  { field: "status", headerName: "상태" },
];

// 검색어 필터 만들기(SELECT BOX)
const getDynamicFields = (
  columnDefs: ColumnDef<CustomBannerWithCenter>[],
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

type CustomBannerWithCenter = Omit<ResultBanner, "center"> & {
  center: string;
};

const convertData = (res: ServiceResponse<ResultBanner[]>) => {
  return (
    res.data
      // default 정렬 : 노출 순서 - 오름차순
      .sort((a, b) => a.orderNumber - b.orderNumber)
      .map((item) => ({
        ...item,
        center: item.center?.name ?? "전체",
      }))
  );
};

const BannerList = () => {
  const { actions } = useMessageStore();
  const [dynamicFields] = useState<DataType[]>(
    () => getDynamicFields(columnDefs, "center|title") as DataType[]
  );
  const [startAt, setStartAt] = useState<Date | undefined>(undefined); // 검색 : 노출 시작일자
  const [endAt, setEndAt] = useState<Date | undefined>(undefined); // 검색 : 노출 종료일자
  const [data, setData] = useState<CustomBannerWithCenter[]>([]); // 빈 배열로 시작
  const [initData, setInitData] = useState<CustomBannerWithCenter[]>([]); // 초기 데이터
  const [checkboxOptions, setCheckboxOptions] = useState<
    CheckBoxBundleProps["initOptions"]
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const checkBoxBundleRef = useRef<{
    getState: () => Record<string, (string | number)[]>;
  } | null>(null);

  // next router 를 위한 호출
  const router = useRouter();
  const pathname = usePathname();

  // 컴포넌트 마운트 시 데이터 가져오기
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // 팝업 데이터 가져오기
        const response = await BannerSelect();
        const popupData = convertData(
          response as unknown as ServiceResponse<ResultBanner[]>
        );

        // 체크박스 옵션 가져오기
        const checkboxResponse = await CommonCodeFindByGroupCode([
          "USE_STATUS",
        ]);

        setData(popupData);
        setInitData(popupData);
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
    columnDefs[2].onCellClicked = (event) => {
      router.push(`${pathname}/${event.data?.id}`);
    };
  }, [pathname, router]);

  // 검색 조건에 따른 필터링 작업
  const handleFilter = (
    fieldName: DataType["id"] | undefined,
    searchValue: string | undefined
  ) => {
    // FILTER 2
    const fieldNames = (fieldName as string).split("|");
    const currentState = checkBoxBundleRef.current
      ? checkBoxBundleRef.current.getState()
      : null;

    const conditions = ArrayUtils.Filter.andConditions(data, [
      // 1. 상태 값
      {
        key: "status",
        filter: (
          value: CustomBannerWithCenter[keyof CustomBannerWithCenter]
        ) => {
          const selectedState = currentState?.USE_STATUS;
          return selectedState?.includes(value as string) || false;
        },
      },

      // 2. 날짜 범위 조건
      {
        key: "startAt",
        filter: (_, item) => {
          if (!startAt || !endAt) return true;

          return isDateInRange(
            startAt as Date,
            endAt as Date,
            item.startAt,
            item.endAt
          );
        },
      },

      // 3. 필드 기반 검색 조건 추가
      ...fieldNames.map((field) => ({
        key: field as keyof CustomBannerWithCenter,
        filter: (
          value: CustomBannerWithCenter[keyof CustomBannerWithCenter],
          item: CustomBannerWithCenter
        ) => {
          if (fieldName === dynamicFields[0].id) {
            return fieldNames
              .map((field) => item[field as keyof CustomBannerWithCenter])
              .some((value) => (value as string).includes(searchValue || ""));
          }
          return (value as string).includes(searchValue || "");
        },
      })),
    ]);
    setInitData(ArrayUtils.Sort.single(conditions, "orderNumber", "asc"));
  };

  // DELETE API
  const handleDelete = useCallback(
    async (data: { id: number }[]) => {
      const seqList = data.map((item) => item.id);
      if (!seqList.length) return;

      // 삭제 확인 후 API 호출
      actions.confirm("삭제 하시겠습니까?", async () => {
        const res = await BannerDelete(seqList); // API 호출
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
      <TitleBox title={"배너 관리"}>
        <Link href={"/banner/insert"}>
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
          handleFilter(fieldName, searchValue);
        }}
        resetOnClick={() => location.reload()}>
        {/* 1. 체크 박스 */}
        {Object.keys(checkboxOptions).length > 0 && (
          <SearchCheckBoxBundle
            ref={checkBoxBundleRef}
            initOptions={checkboxOptions}
          />
        )}

        {/* 2. 노출 기간 */}
        <SearchCalendarBox
          label={{ title: "노출 기간" }}
          selectedPeriod={true} // 기본 고정값
          startAt={startAt}
          endAt={endAt}
          setStartAt={setStartAt}
          setEndAt={setEndAt}
        />
      </SearchContainer>

      {/* 팝업 데이터 테이블 */}
      <div>
        <AdminGrid<CustomBannerWithCenter>
          rowData={initData}
          columnDefs={columnDefs}
          autoSizing={true}
          onDelete={(data) =>
            handleDelete(data as { id: number }[])
          }></AdminGrid>
      </div>
    </>
  );
};

export default BannerList;
