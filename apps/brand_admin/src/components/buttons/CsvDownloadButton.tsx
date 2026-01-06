import { useCallback } from "react";
import ExcelIcon from "@/assets/icon/ExcelIcon";
import { AdminGridProps } from "@/components/grid";

type CsvDownloadButtonProps<T> = {
  data: T[]; // CSV로 변환할 데이터 배열
  filename: string; // CSV 파일 이름
  isHeader?: boolean;
  headers?: (keyof T)[]; // 옵션: 사용할 헤더 키들
  transformRow?: (row: T) => T; // 옵션: 각 행(row)을 변환하는 콜백
  settings?: Pick<AdminGridProps<T>, "isCsvDownload">;
  title?: string;
};

// 자동 headers 추출 함수
const extractHeaders = <T extends object>(data: T[]): (keyof T)[] => {
  return data && data.length > 0 ? (Object.keys(data[0]) as (keyof T)[]) : [];
};

// CSV 생성 함수
const createCsvContent = <T extends object>(
  data: T[],
  isHeader: boolean,
  headers?: (keyof T)[],
  transformRow?: (row: T) => T
) => {
  const rows = transformRow
    ? data.map((row) => transformRow(JSON.parse(JSON.stringify(row))))
    : data;
  const exportData = [];

  // 헤더 추출 (headers가 없을 경우 첫 번째 데이터 객체의 키를 추출)
  if (isHeader) {
    const headerRow = headers
      ? headers.join(",")
      : extractHeaders(rows).join(",");
    exportData.push(headerRow);
  }

  // Body 생성
  const bodyRows = rows.map((row) =>
    headers
      ? headers.map((key) => `"${row[key] ?? ""}"`).join(",")
      : Object.values(row)
          .map((value) => `"${value ?? ""}"`)
          .join(",")
  );

  exportData.push(...bodyRows);

  // excel 한글 깨짐 방지
  return "\uFEFF" + exportData.join("\n");
};

// 링크 클릭시 다운로드
const actionDownload = (url: string, filename: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.includes(".csv") ? filename : `${filename}.csv`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();

  // 다운로드 이후 Garbage Collection 클린업
  setTimeout(() => {
    URL.revokeObjectURL(url); // 다운로드 완료 후 안전하게 해제
    document.body.removeChild(link); // DOM 정리
  }, 100); // 약간의 지연 시간을 추가
};

/******************************** Component ********************************/
const CsvUploadButton = <T extends object>({
  data,
  filename,
  isHeader = true,
  headers,
  transformRow,
  settings,
  title,
}: CsvDownloadButtonProps<T>) => {
  // CSV 다운로드 핸들러: useCallback으로 메모이제이션
  const handleDownload = useCallback(() => {
    const csvContent = createCsvContent(data, isHeader, headers, transformRow);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    actionDownload(url, filename);
  }, [isHeader, data, headers, transformRow, filename]); // 의존성 포함

  return (
    <>
      {settings?.isCsvDownload && (
        <span
          className={`inline-flex items-center gap-[.5rem] text-gray-500 text-label2-regular`}>
          <ExcelIcon />
          <button onClick={handleDownload}>{title ?? "엑셀 다운로드"}</button>
        </span>
      )}
    </>
  );
};

export default CsvUploadButton;
