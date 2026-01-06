"use client";

import clsx from "clsx";
import DataContainer from "@/components/layout/DataContainer";
import MixedChartTypes, {
  MixedChartTypeProps,
} from "@/components/graphs/MixedChartTypes";
import tailwindConfig from "@/../tailwind.config";

// Tailwind 설정 가져오기

const MixedChart = ({ title, data, ...props }: MixedChartTypeProps) => {
  return (
    <DataContainer className={clsx("")} title={title}>
      <MixedChartTypes
        title={title}
        data={data}
        barColor={tailwindConfig.theme.extend.colors.primary[100]}
        lineColor={tailwindConfig.theme.extend.colors.primary[500]}
        className="h-[38.5rem] w-full"
        {...props}
      />
    </DataContainer>
  );
};

export default MixedChart;
