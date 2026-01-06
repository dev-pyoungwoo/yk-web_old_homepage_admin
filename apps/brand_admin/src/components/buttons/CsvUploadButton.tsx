import { ChangeEvent, useRef } from "react";
import ExcelIcon from "@/assets/icon/ExcelIcon";

type CsvUploadButtonProps<T> = {
  columns: (keyof T)[];
  onCsvFileChange: (csvData: T[]) => void;
  transformRow?: (item: { [key: string]: string }) => T;
};

const getCSVData = <T extends object>(
  file: File,
  columns: (keyof T)[],
  resultCallback?: (item: { [key: string]: string }) => T
) => {
  return new Promise<T[]>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (reader.result) {
        const text = reader.result as string;
        const rows = text
          .trim()
          .split("\n") // 줄 단위로 나눈다.
          .map((row) => {
            const result = {} as T;
            const csvValues = row.split(",");

            if (csvValues.length > columns.length)
              console.debug("CSV 정의 파일이 더 많음");

            csvValues.forEach((value, index) => {
              const column = columns[index];
              if (column) result[column] = value as T[keyof T];
            });

            return typeof resultCallback === "function"
              ? resultCallback(result as { [key: string]: string })
              : result;
          }); // 각 줄을 콤마(,)로 자른다.

        resolve(rows);
      } else {
        reject(new Error("No result from file reader"));
      }
    };

    reader.onerror = () => reject(reader.error); // 에러 처리

    reader.readAsText(file, "utf-8"); // 파일을 텍스트로 변환
  });
};

/******************************** Component ********************************/
const CsvUploadButton = <T extends object>({
  columns,
  onCsvFileChange,
  transformRow,
}: CsvUploadButtonProps<T>) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleClick = () => fileInputRef.current?.click();
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; // 선택된 파일 가져오기 (첫 번째 파일)
    if (file) {
      console.log("선택된 파일: ", file);
      getCSVData<T>(file, columns, transformRow).then(onCsvFileChange);
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-[.5rem] text-gray-500 text-label2-regular`}>
      <ExcelIcon />
      <button onClick={handleClick}>엑셀 업로드</button>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }} // 숨겨진 input
        accept={".csv"}
        onChange={handleFileChange} // 파일 선택 이벤트 처리
      />
    </span>
  );
};

export default CsvUploadButton;
