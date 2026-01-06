"use client";

import clsx from "clsx";

import {
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
} from "recharts";
import DataContainer from "@/components/layout/DataContainer";

export type BarLineChartProps = {
  title: string;
  data?: {
    date: string;
    count: number;
  }[];
  barColor?: string;
  lineColor?: string;
  className?: string;
};

const BarLineChart = ({
  title,
  data,
  barColor,
  lineColor,
  className,
}: BarLineChartProps) => {
  return (
    <DataContainer
      className={clsx(" p-6 sm:p-8 space-y-4", className)}
      title={title}>
      <ResponsiveContainer className="-ml-2.5" width="100%" height="90%">
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" fontSize={12} />
          <YAxis fontSize={12} tickCount={8} />
          <Tooltip />
          <Bar dataKey="count" fill={barColor} barSize={35} />
          <Line
            dataKey="count"
            stroke={lineColor}
            strokeWidth={2}
            dot={true}
            activeDot={{ r: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </DataContainer>
  );
};

export default BarLineChart;
