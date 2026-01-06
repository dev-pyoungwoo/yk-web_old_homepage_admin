// components/common/LoadingSpinner.tsx
"use client";

import React, { useEffect, useState } from "react";
import { clsx } from "clsx";

// 색상 매핑
const colorMap = {
  primary: "bg-blue-500 text-blue-500",
  secondary: "bg-purple-500 text-purple-500",
  success: "bg-green-500 text-green-500",
  danger: "bg-red-500 text-red-500",
  warning: "bg-yellow-500 text-yellow-500",
  info: "bg-cyan-500 text-cyan-500",
};

const borderColorMap = {
  primary: "border-[#3b82f6]",
  secondary: "border-[#a855f7]",
  success: "border-[#22c55e]",
  danger: "border-[#ef4444]",
  warning: "border-[#eab308]",
  info: "border-[#06b6d4]",
};

// 크기 매핑
const sizeMap = {
  sm: {
    container: "p-3",
    text: "text-sm",
    spinner: "w-8 h-8",
    dots: "text-lg",
    wave: "h-10 gap-1",
    waveBars: "w-1 h-6",
    circle: "w-8 h-8 border-2",
    gradient: "h-1.5 w-48",
  },
  md: {
    container: "p-5",
    text: "text-base",
    spinner: "w-12 h-12",
    dots: "text-xl",
    wave: "h-16 gap-1.5",
    waveBars: "w-1.5 h-10",
    circle: "w-12 h-12 border-3",
    gradient: "h-2 w-64",
  },
  lg: {
    container: "p-6",
    text: "text-lg",
    spinner: "w-16 h-16",
    dots: "text-2xl",
    wave: "h-20 gap-2",
    waveBars: "w-2 h-14",
    circle: "w-16 h-16 border-4",
    gradient: "h-2.5 w-80",
  },
};

const positionClass = {
  fixed: "fixed inset-0 z-50",
  absolute: "absolute inset-0 z-10",
  relative: "relative z-10 my-4",
};

export interface LoadingSpinnerProps {
  isLoading: boolean;
  text?: string;
  variant?: "pulse" | "wave" | "dots" | "circle" | "gradient";
  position?: "fixed" | "absolute" | "relative";
  size?: "sm" | "md" | "lg";
  color?: "primary" | "secondary" | "success" | "danger" | "warning" | "info";
  backdrop?: boolean;
  duration?: number;
}

const LoadingBar = ({
  isLoading,
  text = "",
  variant = "pulse",
  position = "fixed",
  size = "md",
  color = "primary",
  backdrop = true,
  duration = 300,
}: LoadingSpinnerProps) => {
  const [progress, setProgress] = useState(0);
  const [dots, setDots] = useState("");

  // 점이 늘어나는 애니메이션 효과
  useEffect(() => {
    if (!isLoading || variant !== "dots") return;

    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, duration);

    return () => clearInterval(interval);
  }, [isLoading, variant]);

  // 진행 바 효과
  useEffect(() => {
    if (!isLoading || variant !== "gradient") return;

    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, duration);

    return () => clearInterval(interval);
  }, [isLoading, variant]);

  if (!isLoading) return null;

  return (
    <div
      className={clsx(
        positionClass[position],
        "flex items-center justify-center",
        backdrop && position !== "relative" && "bg-black/30 backdrop-blur-sm"
      )}>
      <div
        className={clsx(
          "flex flex-col items-center justify-center gap-4 rounded-xl bg-white shadow-2xl",
          sizeMap[size].container,
          variant === "dots" && "min-w-48"
        )}>
        {/* 펄스 애니메이션 */}
        {variant === "pulse" && (
          <div
            className={clsx(
              "animate-pulse rounded-full",
              sizeMap[size].spinner,
              colorMap[color].split(" ")[0]
            )}
            style={{
              boxShadow: `0 0 20px ${
                color === "primary"
                  ? "#3b82f6"
                  : color === "secondary"
                    ? "#a855f7"
                    : color === "success"
                      ? "#22c55e"
                      : color === "danger"
                        ? "#ef4444"
                        : color === "warning"
                          ? "#eab308"
                          : "#06b6d4"
              }`,
            }}
          />
        )}

        {/* 웨이브 애니메이션 */}
        {variant === "wave" && (
          <div className={clsx("flex items-end", sizeMap[size].wave)}>
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={clsx(
                  "rounded-full animate-[waveAnimation_1s_ease-in-out_infinite]",
                  sizeMap[size].waveBars,
                  colorMap[color].split(" ")[0]
                )}
                style={{
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* 점 애니메이션 */}
        {variant === "dots" && (
          <div
            className={clsx(
              "font-bold",
              sizeMap[size].dots,
              colorMap[color].split(" ")[1]
            )}>
            {text}
            {dots}
          </div>
        )}

        {/* 원형 로딩 애니메이션 */}
        {variant === "circle" && (
          <div
            className={clsx(
              `rounded-full border-[.7rem] border-solid border-t-transparent animate-spin`,
              sizeMap[size].circle,
              borderColorMap[color]
            )}
          />
        )}

        {/* 그라데이션 프로그레스 바 */}
        {variant === "gradient" && (
          <div
            className={clsx(
              "relative overflow-hidden rounded-full bg-gray-200",
              sizeMap[size].gradient
            )}>
            <div
              className={clsx(
                "absolute top-0 left-0 h-full w-full bg-gradient-to-r",
                color === "primary"
                  ? "from-blue-300 to-blue-600"
                  : color === "secondary"
                    ? "from-purple-300 to-purple-600"
                    : color === "success"
                      ? "from-green-300 to-green-600"
                      : color === "danger"
                        ? "from-red-300 to-red-600"
                        : color === "warning"
                          ? "from-yellow-300 to-yellow-600"
                          : "from-cyan-300 to-cyan-600"
              )}
              style={{
                width: `${progress}%`,
                transition: "width 0.3s ease-in-out",
              }}
            />
          </div>
        )}

        {/* 텍스트 (점 애니메이션이 아닌 경우만) */}
        {text && variant !== "dots" && (
          <div
            className={clsx("font-medium text-gray-800", sizeMap[size].text)}>
            {text}
          </div>
        )}
      </div>
    </div>
  );
};
export default LoadingBar;
