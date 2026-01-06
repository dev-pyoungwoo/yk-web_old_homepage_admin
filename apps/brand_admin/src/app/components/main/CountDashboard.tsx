import * as React from "react";
import DataContainer from "@/components/layout/DataContainer";
import CountItem, { CountItemProps } from "@/app/components/main/CountItem";

const boardData: CountItemProps[] = [
  {
    title: "총 회원 수",
    total: 9999,
    link: "/popup",
  },
  {
    title: "총 문의 수",
    total: 999999,
    link: "/popup",
  },
  {
    title: "총 결제 금액",
    total: 999999,
  },
  {
    title: "총 접속자 수",
    total: 999,
  },
];

const CountDashboard = () => {
  return (
    <DataContainer className="grid md:p-[4rem] md:gap-[2rem] sm:grid-cols-4 grid-cols-2 h-[20.4rem]">
      {boardData.map((data, i) => (
        <CountItem key={i} {...data} />
      ))}
    </DataContainer>
  );
};

export default CountDashboard;
