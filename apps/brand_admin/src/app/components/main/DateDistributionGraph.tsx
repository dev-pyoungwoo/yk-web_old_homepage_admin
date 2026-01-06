"use client";

import React from "react";
import clsx from "clsx";
import DataContainer from "@/components/layout/DataContainer";
import CountUp from "react-countup";
import AnimatedBar from "@/app/components/main/AnimatedBar";

export type DateDistributionGraphProps = {
  column1Title?: string; // 첫 번째 column명
  column2Title?: string; // 두 번째 column명
  data1Title: string;
  data2Title: string;
  title: string;
  className?: string;
  data: { date: string; data_1: number; data_2: number }[];
};

const DateDistributionGraph = ({
  column1Title,
  column2Title,
  data1Title,
  data2Title,
  data,
  title,
  className,
}: DateDistributionGraphProps) => {
  return (
    <DataContainer className={clsx("", className)} title={title}>
      <div className="grid grid-cols-12 text-gray-500 bg-gray-50 text-body4-semi">
        <div className="col-span-1 text-center">
          {column1Title ? column1Title : ""}
        </div>
        <div className="col-span-4 pl-[4rem]">
          {column2Title ? column2Title : ""}
        </div>
        <div className="col-span-7 flex items-center gap-[3rem]">
          <div className="flex items-center gap-1">
            <span className="w-4 h-4 bg-[#25CD76] rounded-sm"></span>
            {data1Title}
          </div>
          <div className="flex items-center gap-1">
            <span className="w-4 h-4 bg-[#2EC9F6] rounded-sm"></span>
            {data2Title}
          </div>
        </div>
      </div>
      {data.map((item, index) => {
        const total = item.data_1 + item.data_2;
        const data1Percent = (item.data_1 / total) * 100;
        const data2Percent = (item.data_2 / total) * 100;

        return (
          <div
            key={index}
            className="grid grid-cols-12 items-center bg-white shadow-sm rounded-[1rem] md:py-[1rem] text-body3-regular">
            <div className="col-span-1 text-center">{index + 1}</div>
            <div className="col-span-4 pl-[4rem]">{item.date}</div>
            <div className="col-span-7 space-y-[1rem] text-body3-semi">
              <div className="flex items-center gap-[1rem]">
                <AnimatedBar data={data1Percent} className={"bg-[#25CD76]"} />
                <span>
                  <CountUp
                    start={0}
                    end={item.data_1}
                    duration={1}
                    separator=","
                  />
                </span>
              </div>
              <div className="flex items-center">
                <AnimatedBar data={data2Percent} className={"bg-[#2EC9F6]"} />
                <span className="ml-2">
                  <CountUp
                    start={0}
                    end={item.data_2}
                    duration={1}
                    separator=","
                  />
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </DataContainer>
  );
};

export default DateDistributionGraph;
