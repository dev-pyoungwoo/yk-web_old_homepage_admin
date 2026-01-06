"use client";

import DefaultGrid from "@/components/grid/DefaultGrid";
import { ColDef, ValueFormatterParams } from "ag-grid-community";
import * as React from "react";
import { useEffect, useState } from "react";
import PageNation from "@/components/box/PageNation";
import TitleBox from "@/components/box/TitleBox";
import SearchCheckBox from "@/components/search/SearchCheckBox";
import SearchContainer from "@/components/layout/SearchContainer";
import { CheckBoxDataType, DataType } from "@/components/inputs/types";
import {
  CommonCodeFindByGroupCode,
  CommonCodeResultProps,
  CommonCodeSelect,
} from "@/app/api/service/commonCodeApi";
import CountDashboard from "@/app/components/main/CountDashboard";
import SearchCalendarBox from "@/components/search/SearchCalendarBox";
import SearchSelectBox from "@/components/search/SearchSelectBox";
import {
  CounselingSelect,
  ResultCounseling,
} from "@/app/api/service/counseling/counselingApi";
import Link from "next/link";

interface StateProps {
  idValue: number | string | null;
  stateValue: CheckBoxDataType[];
  useStateValue: React.Dispatch<React.SetStateAction<CheckBoxDataType[]>>;
  checkedValue?: boolean | undefined;
}
/*TODO 검색 주석해제 추후 예정*/
//체크박스 기능(전체 선택시 나머지 체크 해제)
// const ChangeSetState = ({
//   idValue,
//   useStateValue,
//   checkedValue,
// }: StateProps) => {
//   useStateValue((stateValue) =>
//     stateValue.map((item) => {
//       if (idValue === "ALL") {
//         return item.id === "ALL"
//           ? { ...item, checked: checkedValue }
//           : { ...item, checked: false };
//       } else {
//         stateValue[0].checked = false;
//         return idValue == item.id
//           ? { ...item, checked: checkedValue }
//           : { ...item };
//       }
//     })
//   );
// };

const columnDefs: ColDef[] = [
  {
    field: "no",
    headerName: "No",
    valueGetter: (params) =>
      params.node ? (params.node.rowIndex || 0) + 1 : "",
  },
  {
    field: "code",
    headerName: "문의 코드",
    sortable: false,
    cellRenderer: (params: ValueFormatterParams) => (
      <Link
        href={`/src/app/counseling/%5Bid%5D/components/counseling-page/${params.data.id}`}
        className="text-blue-500">
        {params.value}
      </Link>
    ),
  },
  {
    field: "name",
    headerName: "이름",
    sortable: false,
    cellRenderer: (params: ValueFormatterParams) => (
      <Link
        href={`/src/app/counseling/%5Bid%5D/components/counseling-page/${params.data.id}`}
        className="text-blue-500">
        {params.value}
      </Link>
    ),
    // cellRenderer: (params: ValueFormatterParams) => (
    //   <Link
    //     href={`/counseling/counseling-page/${params.data.id}`}
    //     className="text-blue-500">
    //     {params.value}
    //   </Link>
    // ),
  },
  {
    field: "phone",
    headerName: "전화번호",
    sortable: false,
  },
  {
    field: "region",
    headerName: "지역",
    sortable: false,
    cellRenderer: (params: { value: string }): string => {
      return params.value ? params.value : "-";
    },
  },
  {
    field: "counselingStatus",
    headerName: "상태",
    sortable: false,
    cellRenderer: (params: { value: string }): React.ReactNode => {
      // 상태에 따른 스타일과 텍스트 매핑
      const statusMap = {
        PENDING: { text: "대기중", className: "text-yellow-500 font-medium" },
        RESERVED: { text: "예약완료", className: "text-blue-500 font-medium" },
        CANCELED: { text: "예약취소", className: "text-red-500 font-medium" },
        COMPLETED: {
          text: "상담완료",
          className: "text-green-500 font-medium",
        },
        NO_RESPONSE: { text: "부재중", className: "text-gray-500 font-medium" },
      };

      const status = statusMap[params.value as keyof typeof statusMap] || {
        text: "-",
        className: "",
      };

      return <span className={status.className}>{status.text}</span>;
    },
  },
  {
    field: "requestDateTime",
    headerName: "신청일시",
    sortable: false,
    sort: "desc",
    valueFormatter: (params) =>
      new Date(params.value).toLocaleString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
  },
  {
    field: "url",
    headerName: "원문보기",
    sortable: false,
    cellRenderer: (params: ValueFormatterParams) => (
      <Link
        href={`${params.data.inflowPath}`}
        target={"_blank"}
        className="text-blue-500">
        원문보기
      </Link>
    ),
  },
];

const CounselingPageList = () => {
  const couselingType = "COUNSELING_PAGE";
  const [data, setData] = useState<ResultCounseling[]>([]);
  const [filterDataList, setFilterDataList] = useState<ResultCounseling[]>([]);
  const [pageSize, setPageSize] = useState<number>(999999999); // 한 페이지에 보여지는 수
  const [currentPage, setCurrentPage] = useState<number>(1); // 현재 페이지값
  const totalCurrentPage = 5; // 총 페이지값

  // TODO 검색 주석해제 추후 예정
  // const [startAt, setStartAt] = useState<Date | undefined>(undefined); // 검색 : 노출 시작일자
  // const [endAt, setEndAt] = useState<Date | undefined>(undefined); // 검색 : 노출 종료일자
  //
  // const [stateData, setStateData] = useState<CheckBoxDataType[]>([
  //   { id: 1, text: "공개", checked: true, value: "ENABLED" },
  //   { id: 2, text: "비공개", checked: false, value: "DISABLED" },
  // ]);
  //
  // const [counselingStatusOptions, setCounselingStatusOptions] = useState<
  //   CheckBoxDataType[]
  // >([
  //   { id: "ALL", text: "전체", checked: true },
  //   { id: "PENDING", text: "대기중", checked: false },
  //   { id: "RESERVED", text: "예약완료", checked: false },
  //   { id: "CANCELED", text: "예약취소", checked: false },
  //   { id: "COMPLETED", text: "상담완료", checked: false },
  //   { id: "NO_RESPONSE", text: "부재중", checked: false },
  // ]);
  //
  // const [checkData, setCheckData] = useState<DataType[]>([
  //   { id: "ALL", text: "전체", checked: true },
  //   { id: 1, text: "2차분류", checked: false },
  //   { id: 2, text: "3번 select", checked: false },
  // ]);
  //
  // const regionOptions = [
  //   { id: "SEOUL", text: "서울" },
  //   { id: "INCHEON", text: "인천" },
  //   { id: "DAEJEON", text: "대전" },
  //   { id: "GWANGJU", text: "광주" },
  //   { id: "DAEGU", text: "대구" },
  //   { id: "BUSAN", text: "부산" },
  //   { id: "ULSAN", text: "울산" },
  //   { id: "BUCHEON", text: "부천" },
  //   { id: "JEJU", text: "제주" },
  //   { id: "GYEONGGI_SOUTH", text: "경기 남부" },
  //   { id: "GYEONGGI_NORTH", text: "경기 북부" },
  //   { id: "GANGWON", text: "강원" },
  //   { id: "CHUNGBUK", text: "충북" },
  //   { id: "JEONBUK", text: "전북" },
  //   { id: "GYEONGBUK", text: "경북" },
  //   { id: "CHUNGNAM", text: "충남" },
  //   { id: "GYEONGNAM", text: "경남" },
  //   { id: "JEONNAM", text: "전남" },
  // ];
  //
  // const counselingTypeOptions = [
  //   { id: "PHONE", text: "전화상담" },
  //   { id: "VIDEO", text: "화상상담" },
  //   { id: "IN_PERSON", text: "방문상담" },
  //   { id: "PREMIUM", text: "프리미엄" },
  // ];
  //
  // const inflowPathOptions = [
  //   { id: "NAVER", text: "네이버" },
  //   { id: "INSTA", text: "인스타" },
  // ];

  //TODO 아래 주석 처리된 부분은 실제 디비에서 데이터 호출 하는 기능이므로 주석해제하여 작업 필요
  useEffect(() => {
    Promise.all([
      CounselingSelect(couselingType),
      CommonCodeFindByGroupCode(["BUSINESS_CATEGORY_1"], false),
      CommonCodeSelect(),
    ]).then(([counselingResponse, commonCodeResponse]) => {
      const counseling = counselingResponse.data as ResultCounseling[];
      // const commonCodeType = commonCodeResponse.data;

      // 페이지 상담신청 리스트 불러오기
      console.log(counseling);
      setData(counseling);
      setFilterDataList(counseling as ResultCounseling[]);

      //검색 체크박스 항목들
      //경럭 구분
    });
  }, []);

  //TODO 아래 주석 필터 필터링 기능 추가 해야됨 /*TODO 검색 주석해제 추후 예정*/
  //데이터 필터링
  // const handleFilter = () => {
  //   const selectedState = stateData
  //     .filter((item) => item.checked)
  //     .map((item) => item.value);
  //   // const selectedCareer = careerData
  //   //   .filter((item) => item.checked)
  //   //   .map((item) => item.value);
  //   // const selectedProfession = lawyerProfessionData
  //   //   .filter((item) => item.checked)
  //   //   .map((item) => item.value);
  //   // const selectedProfessionType = lawyerProfessionTypeData
  //   //   .filter((item) => item.checked)
  //   //   .map((item) => item.value);
  //   // const selectedClassification = primaryClassification
  //   //   .filter((item) => item.checked)
  //   //   .map((item) => item.value);
  //
  //   // const filteredData = data.filter((item) => {
  //   //   return (
  //   //     selectedState.length === 0 || selectedState.includes(item.useStatus) //&&
  //   //     // (selectedCareer.length === 0 || selectedCareer.includes(item.career)) &&
  //   //     // (selectedProfession.length === 0 || selectedProfession.includes(item.profession)) &&
  //   //     // (selectedProfessionType.length === 0 || selectedProfessionType.includes(item.professionType)) &&
  //   //     // (selectedClassification.length === 0 || selectedClassification.includes(item.classification))
  //   //   );
  //   // });
  //   setFilterDataList(data as ResultCounseling[]); // 필터링 결과 상태 업데이트
  // };

  return (
    <>
      <TitleBox title={"페이지별 상담 정보 관리"}></TitleBox>
      <CountDashboard />
      {/*TODO 검색 주석해제 추후 예정*/}
      {/*<SearchContainer*/}
      {/*  data={checkData}*/}
      {/*  searchOnClick={handleFilter}*/}
      {/*  resetOnClick={() => location.reload()}>*/}
      {/*  <SearchSelectBox*/}
      {/*    items={counselingTypeOptions}*/}
      {/*    label={{*/}
      {/*      title: "상담방법",*/}
      {/*    }}*/}
      {/*    className="w-[45rem] h-[4.8rem] rounded-[1.5rem]"*/}
      {/*  />*/}

      {/*  <SearchSelectBox*/}
      {/*    items={regionOptions}*/}
      {/*    label={{*/}
      {/*      title: "지역",*/}
      {/*    }}*/}
      {/*    className="w-[45rem] h-[4.8rem] rounded-[1.5rem]"*/}
      {/*  />*/}
      {/*  <SearchCheckBox*/}
      {/*    type={"state"}*/}
      {/*    items={counselingStatusOptions}*/}
      {/*    name={"state"}*/}
      {/*    label={{ title: "상태" }}*/}
      {/*    onChange={({ id, checked }) => {*/}
      {/*      ChangeSetState({*/}
      {/*        idValue: id,*/}
      {/*        stateValue: counselingStatusOptions,*/}
      {/*        useStateValue: setCounselingStatusOptions,*/}
      {/*        checkedValue: checked,*/}
      {/*      });*/}
      {/*    }}*/}
      {/*  />*/}
      {/*  <SearchSelectBox*/}
      {/*    items={inflowPathOptions}*/}
      {/*    label={{*/}
      {/*      title: "유입경로",*/}
      {/*    }}*/}
      {/*    className="w-[45rem] h-[4.8rem] rounded-[1.5rem]"*/}
      {/*  />*/}

      {/*  <SearchCalendarBox*/}
      {/*    label={{ title: "노출 기간" }}*/}
      {/*    selectedPeriod={true} // 기본 고정값*/}
      {/*    startAt={startAt}*/}
      {/*    endAt={endAt}*/}
      {/*    setStartAt={setStartAt}*/}
      {/*    setEndAt={setEndAt}*/}
      {/*  />*/}
      {/*</SearchContainer>*/}
      <PageNation
        totalCount={filterDataList.length}
        limit={pageSize}
        currentPage={currentPage}
        totalCurrentPage={totalCurrentPage}
        onPageChange={setCurrentPage}>
        <DefaultGrid<ResultCounseling>
          rowData={filterDataList}
          columnDefs={columnDefs}
          rowSize={pageSize}
          setRowSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalDataSize={filterDataList.length}
        />
      </PageNation>
    </>
  );
};


//const

//export default CounselingPageList;
