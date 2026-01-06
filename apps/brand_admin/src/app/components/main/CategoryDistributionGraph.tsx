"use client";

import React from "react";
import clsx from "clsx";
import DataContainer from "@/components/layout/DataContainer";
import CountUp from "react-countup";
import AnimatedBar from "@/app/components/main/AnimatedBar";

export type CategoryDistributionGraphProps = {
  column1Title?: string; // 첫 번째 column명
  column2Title?: string; // 두 번째 column명
  column3Title?: string; // 세 번째 column명
  title: string;
  className?: string;
  data: { category: string; data: number }[];
};

const CategoryDistributionGraph = ({
  column1Title,
  column2Title,
  column3Title,
  data,
  title,
  className,
}: CategoryDistributionGraphProps) => {
  const total = data.reduce((sum, item) => sum + item.data, 0);
  return (
    <DataContainer className={clsx("", className)} title={title}>
      <div className="grid grid-cols-12 font-semibold gap-1 text-gray-500 bg-gray-50 p-1 text-body4-semi">
        <div className="col-span-1 text-center">
          {column1Title ? column1Title : ""}
        </div>
        <div className="col-span-4">{column2Title ? column2Title : ""}</div>
        <div className="col-span-6">{column3Title ? column3Title : ""}</div>
      </div>
      {data.map((item, index) => {
        const dataPercent = Math.round((item.data / total) * 100) * 2;
        return (
          <div
            key={index}
            className="grid grid-cols-12 items-center gap-1 bg-white shadow-sm rounded-[1rem] md:py-[1rem] text-body3-regular">
            <div className="col-span-1 text-center">{index + 1}</div>
            <div className="col-span-4">{item.category}</div>
            <div className="col-span-6 flex items-center gap-[1rem]">
              <AnimatedBar data={dataPercent} className={"bg-primary-300"} />
              <span className="text-body3-semi">
                <CountUp start={0} end={item.data} duration={1} separator="," />
              </span>
            </div>
          </div>
        );
      })}
    </DataContainer>
  );
};

export default CategoryDistributionGraph;
