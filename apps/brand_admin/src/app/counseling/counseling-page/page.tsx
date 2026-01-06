"use client";

import { ValueFormatterParams } from "ag-grid-community";
import * as React from "react";
import { useEffect, useState } from "react";
import TitleBox from "@/components/box/TitleBox";
import CountDashboard from "@/app/components/main/CountDashboard";
import {
  findCounselingByAll,
  ResultCounseling,
} from "@/app/api/service/counseling/counselingApi";
import Link from "next/link";
import ServerSideGrid from "@/components/grid/ServerSideGrid";
import { ColumnDef } from "@/components/grid";
import { useRouter } from "next/navigation";

// interface StateProps {
//   idValue: number | string | null;
//   stateValue: CheckBoxDataType[];
//   useStateValue: React.Dispatch<React.SetStateAction<CheckBoxDataType[]>>;
//   checkedValue?: boolean | undefined;
// }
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

const columnDefs: ColumnDef<ResultCounseling>[] = [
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
        href={`/counseling/counseling-page/${params.data.id}`}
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
        href={`/counseling/counseling-page/${params.data.id}`}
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
    // sort: "desc",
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
  const queryString = window.location.search;
  const [data, setData] = useState<ResultCounseling[]>([]);
  // const [pagination, setPagination] = useState();

  const router = useRouter();
  // const [data, setData] = useState<ResultCounseling[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  //TODO 페이징 관련 객체 타입 선언 필요 API?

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

  const fetchDataFromQuery = async () => {
    setLoading(true);

    try {
      // 현재 URL의 쿼리스트링 가져오기
      const query = new URLSearchParams(window.location.search);
      const page = parseInt(query.get("page") || "0"); // 페이지 기본값 0
      const size = parseInt(query.get("size") || "50"); // 한 페이지당 아이템 개수 기본값 10
      const keyword = query.get("keyword"); // 검색 키워드 (존재하지 않을 수 있음)

      // API 호출
      const res = await findCounselingByAll(page, size, "COUNSELING_PAGE", {
        keyword,
      });

      // 데이터 및 총 개수 업데이트
      setData(res.data.content);
      setTotal(res.data.totalElements);
    } catch (error) {
      console.error("데이터 로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  //TODO 아래 주석 처리된 부분은 실제 디비에서 데이터 호출 하는 기능이므로 주석해제하여 작업 필요
  useEffect(() => {
    // 현재 URL의 검색 조건과 페이지 정보를 기반으로 데이터 조회
    fetchDataFromQuery();

    // popstate 이벤트 (뒤로 가기, 앞으로 가기) 처리
    // const handlePopState = () => fetchDataFromQuery();
    // window.addEventListener("popstate", handlePopState);
    //
    // return () => {
    //   window.removeEventListener("popstate", handlePopState);
    // };

    // Promise.all([
    //   CommonCodeFindByGroupCode(["BUSINESS_CATEGORY_1"], false),
    // ]).then(([counselingResponse]) => {
    //   const counseling = counselingResponse.data as ResultCounseling[];
    //   setData(counseling);
    // });
  }, []);

  // 페이지 변경 시 URL 쿼리스트링 및 API 요청 업데이트
  const handlePageChange = (newPage: number, pageSize: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", String(newPage));
    params.set("size", String(pageSize));

    // URL 업데이트
    // router.push(`?${params.toString()}`);
    location.href = `?${params.toString()}`;

    // 데이터 로드
    // fetchDataFromQuery();
  };

  // 검색 기능 (키워드로 필터 적용)
  const handleSearch = (keyword: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("keyword", keyword);
    params.set("page", "0"); // 검색 시 페이지를 0으로 초기화

    // URL 업데이트
    router.push(`?${params.toString()}`);

    // 데이터 로드
    fetchDataFromQuery();
  };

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

      {/*<PageNation*/}
      {/*  totalCount={filterDataList.length}*/}
      {/*  limit={pageSize}*/}
      {/*  currentPage={currentPage}*/}
      {/*  totalCurrentPage={totalCurrentPage}*/}
      {/*  onPageChange={setCurrentPage}>*/}
      {/*  <DefaultGrid<ResultCounseling>*/}
      {/*    rowData={filterDataList}*/}
      {/*    columnDefs={columnDefs}*/}
      {/*    rowSize={pageSize}*/}
      {/*    setRowSize={setPageSize}*/}
      {/*    currentPage={currentPage}*/}
      {/*    setCurrentPage={setCurrentPage}*/}
      {/*    totalDataSize={filterDataList.length}*/}
      {/*  />*/}
      {/*</PageNation>*/}

      {!loading ? (
        <ServerSideGrid
          rowData={data}
          columnDefs={columnDefs}
          pagination={{
            total,
            page: parseInt(
              new URLSearchParams(window.location.search).get("page") || "0"
            ),
            size: parseInt(
              new URLSearchParams(window.location.search).get("size") || "50"
            ),
          }}
          queryString={queryString}
          onPageChange={handlePageChange}
        />
      ) : (
        <div>로딩 중...</div>
      )}
    </>
  );
};

export default CounselingPageList;
