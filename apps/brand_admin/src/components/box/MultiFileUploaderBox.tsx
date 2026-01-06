"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import PrimaryButton from "@/components/buttons/NormalButton";
import { useMessageStore } from "@/store/MessageStore";
import {
  convertToRem,
  fileToBase64,
  FileUploadBox,
} from "@/components/box/ImageUploaderBox";
import { InfoButton } from "@/components/buttons";
import { FileData } from "@/app/api/types";

interface MultiFileUploaderProps {
  /** 초기 이미지 path 목록 */
  imageSrcList?: FileData[];
  /** 파일 업로드 이벤트 */
  onFilesChange: (files: File[]) => void;
  /** 업로드 타입 */
  allowedMimeTypes?: string[];
  /** 이미지 업로드 최대 개수 */
  maxFileCount?: number;
  /** 이미지 가로 사이즈 */
  width?: number;
  /** 이미지 세로 사이즈 */
  height?: number;
  /** 상위 컴포넌트에서 제공한 Setter */
  setImageSrcList?: (data: FileData[]) => void;
}

const MultiFileUploaderBox = ({
  imageSrcList,
  onFilesChange,
  allowedMimeTypes = ["image/jpeg", "image/png", "image/jpg"],
  maxFileCount = 6,
  width = 200,
  height = 220,
  setImageSrcList,
}: MultiFileUploaderProps) => {
  /** 추가 업로드 목록 */
  const [fileList, setFileList] = useState<File[]>([]);
  /** 초기 이미지(src) + 새로 업로드된 이미지(preview src) 목록 */
  const [previewList, setPreviewList] = useState<FileData[]>(
    imageSrcList ?? []
  );
  /** 파일 Ref -> 파일 찾기 버튼 */
  const fileInputRef = useRef<HTMLInputElement>(null);
  /** alert, popup Action */
  const { actions } = useMessageStore();
  /** 이미지 가로 사이즈 */
  const widthRem = convertToRem(width);
  /** 이미지 세로 사이즈 */
  const heightRem = convertToRem(height);
  /** 파일 업로드 Handler -> validation */
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);
    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    /** 파일 필터링 */
    files.forEach((file) => {
      if (allowedMimeTypes.includes(file.type)) {
        validFiles.push(file);
      } else {
        invalidFiles.push(file.name); // 지원하지 않는 파일
      }
    });

    /** 지원하지 않는 파일 알림 */
    if (invalidFiles.length > 0) {
      const mimeTypesSuffixes = allowedMimeTypes
        .map((type) => type.split("/")[1])
        .join(", ");
      actions.alert(
        `지원하지 않는 파일 형식입니다.\n${invalidFiles.join(", ")}\n\n허용 형식: ${mimeTypesSuffixes}`
      );
    }

    /** 파일 병합(기존 + 새 파일) */
    const newFileList = [...fileList, ...validFiles].slice(0, maxFileCount);

    /** 최대 개수 초과 알림 */
    if (validFiles.length + previewList.length > maxFileCount) {
      actions.alert(
        `파일은 최대 ${maxFileCount}개까지만 업로드할 수 있습니다.`
      );
    }

    /** 미리보기 처리 */
    const newPreviews: FileData[] = await Promise.all(
      validFiles.map(async (file) => {
        const base64Path = await fileToBase64(file); // Base64 변환
        return {
          id: 0,
          groupId: 0,
          name: "",
          path: base64Path, // Base64 데이터
          originalFileName: "",
        };
      })
    );

    const updatedPreviewList = [...previewList, ...newPreviews].slice(
      0,
      maxFileCount
    );

    setFileList(newFileList);
    setPreviewList(updatedPreviewList); // 미리보기 업데이트
    onFilesChange(newFileList); // 부모 컴포넌트로 파일 전달
    event.target.value = ""; // input 초기화
  };

  /** PreviewList 변경 감지하여 id != null 데이터 필터링 */
  useEffect(() => {
    const validItems = previewList.filter((item) => item.id !== 0);
    // 상위 컴포넌트로 필터링된 데이터 전달
    if (setImageSrcList) {
      setImageSrcList(validItems);
    }
  }, [previewList, setImageSrcList]);

  /** 파일/이미지 삭제 처리 */
  const handleRemoveFile = (index: number) => {
    const updatedFileList = [...fileList];
    const updatedPreviewList = [...previewList];
    updatedFileList.splice(index, 1); // 선택한 파일 제거
    updatedPreviewList.splice(index, 1); // 해당 미리보기 제거

    setFileList(updatedFileList);
    setPreviewList(updatedPreviewList);
    onFilesChange(updatedFileList); // 부모로 업데이트된 파일 목록 전달
  };

  return (
    <div className={`flex gap-[1rem]`}>
      <div>
        {/* 업로드된 파일 목록 */}
        {previewList.length > 0 ? (
          <ul className="space-y-2 grid grid-cols-3 gap-4">
            {previewList.map((img: FileData, index) => (
              <li
                key={index}
                className="flex flex-col items-center gap-2 justify-center">
                {/* 이미지 미리보기 */}
                <Image
                  src={img.path}
                  alt={`Uploaded image ${index}`}
                  width={100}
                  height={100}
                  style={{
                    objectFit: "contain",
                    width: widthRem,
                    height: heightRem,
                  }}
                  className="object-cover"
                />
                {/* 삭제 버튼 */}
                <InfoButton
                  type="button"
                  title="삭제"
                  size="sm"
                  className="text-red-500 hover:underline"
                  onClick={() => handleRemoveFile(index)}
                />
              </li>
            ))}
          </ul>
        ) : (
          // default 파일 업로드
          <FileUploadBox widthRem={widthRem} heightRem={heightRem} />
        )}
      </div>
      <div className="flex items-center gap-4">
        {/* 파일 찾기 버튼 */}
        <PrimaryButton
          className="w-[12rem] h-[4.8rem]"
          title="파일찾기"
          onClick={() => fileInputRef.current?.click()}
        />

        {/* 숨겨진 파일 입력 */}
        <Input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept={allowedMimeTypes.join(", ")} // 허용 파일 타입 연결
          multiple // 다중 파일 업로드 허용
          onChange={handleFileUpload}
        />
      </div>
    </div>
  );
};

export default MultiFileUploaderBox;
