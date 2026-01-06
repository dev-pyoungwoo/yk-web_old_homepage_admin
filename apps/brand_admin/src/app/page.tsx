"use client";

import * as React from "react";
import CountDashboard from "@/app/components/main/CountDashboard";
import RankTable from "@/app/components/main/RankTable";
import MasonryGrid from "@/components/grid/MasonryGrid";
import MixedChart from "@/app/components/main/MixedChart";
import DateDistributionGraph from "@/app/components/main/DateDistributionGraph";
import CategoryDistributionGraph from "@/app/components/main/CategoryDistributionGraph";
import { getUserData, UserData } from "@/util/authUtils";

// 1. 접속자수 목업 데이터
const data = [
  { date: "2025.02.12", count: 50000 },
  { date: "2025.02.13", count: 48000 },
  { date: "2025.02.14", count: 52000 },
  { date: "2025.02.15", count: 40000 },
  { date: "2025.02.16", count: 53000 },
  { date: "2025.02.17", count: 96000 },
  { date: "2025.02.18", count: 42000 },
];

// 2-1. 랭크 데이터 :: 메뉴별 게시글 수
const rankData = [
  { category: "의뢰인 후기", count: 10 },
  { category: "의뢰인 후기", count: 57 },
  { category: "YK 뉴스", count: 102 },
  { category: "YK TV", count: 276 },
  { category: "법률 지식인", count: 3028 },
  { category: "언론 보도", count: 8151 },
  { category: "업무 사례", count: 12296 },
];

// 2-2. 랭크 데이터 :: 일간 검색 순위
const rankData2 = [
  { category: "명예훼손", count: 90 },
  { category: "음주 운전", count: 45 },
  { category: "보험사기", count: 36 },
  { category: "공무집행방해", count: 20 },
  { category: "이혼 항소", count: 14 },
  { category: "부장판사", count: 10 },
  { category: "학대", count: 8 },
  { category: "상간녀 소송", count: 7 },
  { category: "보이스 피싱", count: 6 },
  { category: "음주", count: 2 },
];

// 3. 기기별 접속자 수
const deviceAccData = [
  { date: "2025.02.18", data_1: 41762, data_2: 15489 },
  { date: "2025.02.17", data_1: 66600, data_2: 30442 },
  { date: "2025.02.16", data_1: 29739, data_2: 24849 },
  { date: "2025.02.15", data_1: 19202, data_2: 23490 },
  { date: "2025.02.14", data_1: 34707, data_2: 24490 },
  { date: "2025.02.13", data_1: 24210, data_2: 27227 },
  { date: "2025.02.12", data_1: 34991, data_2: 30727 },
];

// 4. 일간 메뉴별 접속 순위
const categoryAccData = [
  {
    category: "업무사례",
    data: 9506,
  },
  {
    category: "구성원",
    data: 8813,
  },
  {
    category: "언론 속 YK",
    data: 7456,
  },
  {
    category: "의뢰인 후기",
    data: 5506,
  },
  {
    category: "업무분야",
    data: 2289,
  },
  {
    category: "YK TV",
    data: 657,
  },
  {
    category: "오시는 길",
    data: 508,
  },
];

const MainPage = () => {
  const userData: UserData | null = getUserData();

  return (
    <>
      {userData && ["SUPER_ADMIN", "ADMIN"].includes(userData?.role) && (
        <>
          <div className={`h-[7.6rem] border-solid border-primary-600`}>
            <div className={`flex gap-[2rem] items-center`}>
              <h1
                className={"font-bold text-xl text-gray-800 md:text-heading1"}>
                Dashboard
              </h1>
            </div>
          </div>
          <div className={`flex flex-col gap-[4rem]`}>
            <CountDashboard />
            <MasonryGrid>
              <MixedChart title={"주간 접속자 수"} data={data} />
              <MixedChart
                title={"주간 접속 회원 수 (로그인 계정)"}
                data={data}
              />
              <RankTable
                title={"메뉴별 게시글 수"}
                column2Title={"카테고리"}
                column3Title={"게시글 수"}
                data={rankData}
              />
              <DateDistributionGraph
                column2Title={"날짜"}
                data1Title={"PC"}
                data2Title={"MOBILE"}
                title={"기기별 접속자 수"}
                data={deviceAccData}
              />
              <RankTable
                title={"일간 검색 순위"}
                column2Title={"검색어"}
                column3Title={"검색 수"}
                data={rankData2}
              />
              <CategoryDistributionGraph
                title={"일간 메뉴별 접속 순위"}
                column1Title={"순위"}
                column2Title={"메뉴"}
                column3Title={"페이지 접속 수(PV)"}
                data={categoryAccData}
              />
            </MasonryGrid>
          </div>
        </>
      )}
    </>
  );
};

export default MainPage;
