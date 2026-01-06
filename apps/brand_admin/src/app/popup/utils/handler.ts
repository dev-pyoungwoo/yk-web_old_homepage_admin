import { useCallback } from "react";
import { FileData } from "@/app/api/types";

/**
 * 파일 등록 Handler
 * @param handlePropValueChange // 값 변경
 * @param setImageSrc // 이미지 변경
 * @param fileKey // file 키
 * @param thumbnailKey // thumbnail 키
 */
export const useFileChangeHandler = <T>(
  handlePropValueChange: (
    key: keyof T,
    value: T[keyof T] | File | FileData[] | File[]
  ) => void,
  setImageSrc: (src: string) => void,
  fileKey: keyof T,
  thumbnailKey: keyof T
): ((file: File, imgSrc: string) => void) => {
  return useCallback(
    (file: File, imgSrc: string) => {
      // 'file' 값 변경
      handlePropValueChange(fileKey as keyof T, file);

      // 'thumbnail' 초기화
      handlePropValueChange(thumbnailKey as keyof T, []);

      // 이미지 소스 업데이트
      setImageSrc(imgSrc);
    },
    [fileKey, handlePropValueChange, setImageSrc, thumbnailKey]
  );
};
