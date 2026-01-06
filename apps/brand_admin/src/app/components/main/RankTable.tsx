"use client";

import clsx from "clsx";
import DataContainer from "@/components/layout/DataContainer";
import CountUp from "react-countup";
import * as React from "react";

export type RankTableProps = {
  title: string;
  column1Title?: string;
  column2Title?: string;
  column3Title?: string;
  data: { category: string; count: number }[];
  className?: string;
};

const RankTable = ({
  data,
  title,
  column1Title,
  column2Title,
  column3Title,
  className,
}: RankTableProps) => {
  return (
    <DataContainer className={clsx("", className)} title={title}>
      <div className="grid grid-cols-12 bg-gray-50 text-body4-semi text-gray-500">
        <div className="col-span-1 text-center ">
          {column1Title ? column1Title : ""}
        </div>
        <div className="col-span-6">{column2Title ? column2Title : ""}</div>
        <div className="col-span-5">{column3Title ? column3Title : ""}</div>
      </div>
      {data.map((item, index) => (
        <div
          key={index}
          className="grid grid-cols-12 items-center text-body3-regular bg-white shadow-sm rounded-[1rem] md:py-[1rem]">
          <div className="col-span-1 text-center">{index + 1}</div>
          <div className="col-span-6 ">{item.category}</div>
          <div className="col-span-5 text-body3-semi">
            <CountUp start={0} end={item.count} duration={1} separator="," />
          </div>
        </div>
      ))}
    </DataContainer>
  );
};

export default RankTable;
