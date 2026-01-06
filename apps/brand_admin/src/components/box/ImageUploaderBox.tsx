import FileUploadSvg from "@/assets/icon/FileUploadSvg";
import PrimaryButton from "@/components/buttons/NormalButton";
import { Input } from "@/components/ui/input";
import { useMessageStore } from "@/store/MessageStore";
import Image from "next/image";
import React, { RefObject } from "react";

interface ImageUploaderBoxProps {
  imageSrc: string;
  onImageChange: (file: File, imageSrc: string) => void; // 부모의 파일 변경 핸들러
  fileInputRef: RefObject<HTMLInputElement | null>;
  allowedMimeTypes?: string[]; // 허용된 MIME 타입 (선택적으로 커스터마이징 가능)
  children?: React.ReactNode;
  width?: number; // 이미지 가로 사이즈
  height?: number; // 이미지 세로 사이즈
}

// imageSrc 속성에서만 사용할 URL 처리 함수
export const getDisplayImageUrl = (caseResultSectionImageUrl: string) => {
  if (!caseResultSectionImageUrl) return "";

  // base64 이미지이거나 이미 http로 시작하는 URL은 그대로 반환
  if (
    caseResultSectionImageUrl.startsWith("data:image/") ||
    caseResultSectionImageUrl.startsWith("http") ||
    caseResultSectionImageUrl.startsWith(
      process.env.NEXT_PUBLIC_IMG_BASE_URL || ""
    )
  ) {
    return caseResultSectionImageUrl;
  }

  // 그 외에는 baseUrl 추가
  return (
    (process.env.NEXT_PUBLIC_IMG_BASE_URL || "") + caseResultSectionImageUrl
  );
};

const ImageUploaderBox = ({
  imageSrc,
  onImageChange,
  fileInputRef,
  allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
    "image/avif",
    "image/bmp",
    "image/tiff",
  ],
  children,
  width = 200,
  height = 220,
}: ImageUploaderBoxProps) => {
  const { actions } = useMessageStore();
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.currentTarget.files?.[0];
    if (file) {
      // MIME 타입 체크
      if (!allowedMimeTypes.includes(file.type)) {
        // 허용된 MIME 타입
        const mimeTypesSuffixes = allowedMimeTypes
          .map((type) => type.split("/")[1])
          .join(", ");
        actions.alert(
          `지원하지 않는 파일 형식입니다. 
          ${mimeTypesSuffixes} 파일만 업로드해주세요.`
        );
        event.target.value = ""; // 파일 선택 초기화
        return;
      }

      try {
        const image = await fileToBase64(file); // Base64 변환
        onImageChange(file, image as string); // 부모 컴포넌트로 파일 전달
      } catch (error) {
        console.error("파일 처리 중 에러 발생:", error);
      }
    }
  };
  const widthRem = convertToRem(width);
  const heightRem = convertToRem(height);

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-[1rem]">
        {/* 이미지 or 업로드 아이콘 */}
        {imageSrc !== "" ? (
          <Image
            src={imageSrc}
            alt="Uploaded Image"
            width={width}
            height={height}
            style={{
              objectFit: "contain",
              width: `${widthRem}`,
              height: `${heightRem}`,
            }}
          />
        ) : (
          // default 파일 업로드
          <FileUploadBox widthRem={widthRem} heightRem={heightRem} />
        )}

        {/* 업로드 버튼 */}
        <PrimaryButton
          className="flex-none w-[12rem] h-[4.8rem]"
          title="파일찾기"
          onClick={() => fileInputRef?.current?.click()}
        />

        {/* 숨겨진 파일 입력 */}
        <Input
          type="file"
          ref={fileInputRef}
          name="imageBase64"
          className="hidden"
          accept={allowedMimeTypes.join(", ")} // 허용된 MIME 타입 연결
          onChange={handleFileUpload}
        />
      </div>
      {children}
    </div>
  );
};

export default ImageUploaderBox;

// Base64 파일 변환 함수
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => {
      reject("파일을 읽는 중에 오류가 발생했습니다: " + error);
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Rem 값 계산
 * @param value
 */
export function convertToRem(value?: number): string | undefined {
  if (value !== undefined) {
    return `${value / 10}rem`;
  }
  return undefined;
}

/**
 * 파일 업로드 박스
 */
interface FileUploadBoxProps {
  widthRem?: string;
  heightRem?: string;
}

export const FileUploadBox = ({ widthRem, heightRem }: FileUploadBoxProps) => {
  return (
    <div
      style={{ width: widthRem, height: heightRem }}
      className="bg-gray-50 border-dashed border-2 border-gray-300 flex items-center justify-center rounded-xl">
      <FileUploadSvg />
    </div>
  );
};
