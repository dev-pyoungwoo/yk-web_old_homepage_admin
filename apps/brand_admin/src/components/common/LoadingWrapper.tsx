"use client";

import React, { ReactNode } from "react";
import LoadingBar, {
  LoadingSpinnerProps,
} from "@/app/components/search/LoadingBar";

type LoadingWrapperProps = LoadingSpinnerProps & {
  children: ReactNode;
};

const LoadingWrapper = ({
  isLoading,
  children,
  text = "데이터를 불러오는 중입니다.",
  variant = "wave",
  size = "lg",
  color = "success",
  position = "fixed",
  backdrop = true,
}: LoadingWrapperProps) => {
  if (isLoading) {
    return (
      <LoadingBar
        isLoading={isLoading}
        variant={variant}
        size={size}
        color={color}
        position={position}
        backdrop={backdrop}
        text={text}
      />
    );
  }

  return <>{children}</>;
};

export default LoadingWrapper;
