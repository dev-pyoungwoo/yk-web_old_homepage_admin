"use client";

import { JSX, useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  BarController,
  LineController,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineController,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

export type MixedChartTypeProps = {
  title: string;
  data: {
    date: string;
    count: number;
  }[];
  barColor?: string;
  lineColor?: string;
  className?: string;
};

const MixedChartTypes: ({
  title,
  data,
  barColor,
  lineColor,
  className,
}: MixedChartTypeProps) => JSX.Element = ({
  title,
  data,
  barColor,
  lineColor,
  className,
}: MixedChartTypeProps) => {
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<ChartJS | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.data = {
        labels: data.map((item) => item.date.substring(5)),
        datasets: [
          {
            type: "line",
            label: title,
            data: data.map((item) => item.count), // 데이터 값
            borderColor: lineColor || "rgba(255, 99, 132, 0.8)",
            borderWidth: 2,
            pointBackgroundColor: lineColor || "rgba(255, 99, 132, 0.8)",
            pointRadius: 2,
            fill: false,
          },
          {
            type: "bar",
            label: title,
            data: data.map((item) => item.count),
            backgroundColor: barColor || "rgba(75, 192, 192, 0.5)",
          },
        ],
      };

      chartInstanceRef.current.update();
      return;
    }

    chartInstanceRef.current = new ChartJS(ctx, {
      type: "bar",
      data: {
        labels: data.map((item) => item.date.substring(5)),
        datasets: [
          {
            type: "line",
            label: title,
            data: data.map((item) => item.count),
            borderColor: lineColor || "rgba(255, 99, 132, 0.8)",
            borderWidth: 2,
            pointBackgroundColor: lineColor || "rgba(255, 99, 132, 0.8)",
            pointRadius: 2,
            fill: false,
          },
          {
            type: "bar",
            label: title,
            data: data.map((item) => item.count),
            backgroundColor: barColor || "rgba(75, 192, 192, 0.5)",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
            position: "top",
          },
          title: {
            display: false,
            text: "Bar and Line Mixed Chart",
          },
          tooltip: {
            callbacks: {
              title: (tooltipItems) => {
                const index = tooltipItems[0].dataIndex;
                return data[index].date;
              },
              label: (tooltipItem) => {
                const value = tooltipItem.raw;
                return `${title}: ${value}`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              maxTicksLimit: 10, // Y축 눈금 개수 최대 10개
            },
          },
        },
      },
    });

    return () => {
      chartInstanceRef.current?.destroy();
      chartInstanceRef.current = null;
    };
  }, [data, title, barColor, lineColor]);

  if (!data || data.length === 0) {
    return <p>데이터가 없습니다.</p>;
  }

  return (
    <div className={`relative ${className || ""}`}>
      <canvas
        ref={chartRef}
        style={{
          display: "block",
        }}></canvas>
    </div>
  );
};

export default MixedChartTypes;
