import { Dispatch, SetStateAction, useCallback, useState } from "react";
import { FileData } from "@/app/api/types";

/**
 * 파일 등록 Handler
 * @param handlePropValueChange // 값 변경
 * @param fileKey // file 키
 * @param thumbnailKey // thumbnail 키
 */
export const useFileState = <T>(
  handlePropValueChange: (
    key: keyof T,
    value: T[keyof T] | File | FileData[] | File[]
  ) => void,
  fileKey: keyof T,
  thumbnailKey: keyof T
): {
  handler: (file: File, imgSrc: string) => void;
  src: string;
  setSrc: Dispatch<SetStateAction<string>>;
} => {
  const [src, setSrc] = useState<string>("");

  return {
    handler: useCallback(
      (file: File, imgSrc: string) => {
        // 'file' 값 변경
        handlePropValueChange(fileKey, file);

        // 'thumbnail' 초기화
        handlePropValueChange(thumbnailKey, []);

        // 이미지 소스 업데이트
        setSrc(imgSrc);
      },
      [fileKey, handlePropValueChange, setSrc, thumbnailKey]
    ),
    src,
    setSrc,
  };
};
