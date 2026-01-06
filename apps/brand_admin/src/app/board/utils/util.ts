import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { DataType } from "@/components/inputs";
import {
  BusinessProcessItemType,
  BusinessProcessType,
} from "@/app/api/service/boardBusinessApi";

/**
 * Record<string, CommonCodeResultProps> -> DataType[]  :: convert
 * @param codeMap
 */
export const convertRecordToDataType = (
  codeMap: Record<string, CommonCodeResultProps[]>
): DataType[] => {
  const convert = (items: CommonCodeResultProps[]): DataType[] =>
    items
      .filter((code) => code.useStatus === "ENABLED")
      .map((code) => ({
        id: code.id ?? null,
        text: code.name,
        children: code.children?.length ? convert(code.children) : undefined,
      }));

  // 모든 배열을 하나로 합쳐서 변환
  const allItems = Object.values(codeMap).flat(); // 배열 평탄화
  return convert(allItems);
};

export type StringRecord = {
  [key: string]: string;
};

// {패턴}n 형식의 키를 가진 데이터끼리 묶음 처리
export const transformContents = (
  contents: string | StringRecord
): Record<string, unknown[] | unknown> => {
  const result: Record<string, unknown[] | unknown> = {};

  // string 타입으로 받은 경우 빈 객체 반환 (또는 JSON 파싱 시도)
  if (typeof contents === "string") {
    try {
      contents = JSON.parse(contents) as StringRecord;
    } catch {
      return result;
    }
  }

  if (!contents || typeof contents !== "object") return result;

  const contentsObj = contents as StringRecord;

  for (const key of Object.keys(contentsObj)) {
    const match = key.match(/(\D+)(\d+)$/); // baseKey + 숫자로 끝나는 부분

    if (match) {
      const [, baseKey, index] = match; // baseKey: "conceptSubTitle", index: "1"

      if (!result[baseKey]) {
        result[baseKey] = [];
      }

      const value = contentsObj[key];
      if (value !== undefined) {
        const arr = result[baseKey] as unknown[];
        arr[Number(index) - 1] = value;
      }
    } else {
      // 숫자가 없으면 바로 추가
      result[key] = contentsObj[key];
    }
  }

  return result;
};

// 타입 캐스팅
export function getProp<T>(obj: unknown, key: string, fallback: T): T {
  if (
    typeof obj === "object" &&
    obj !== null &&
    Object.prototype.hasOwnProperty.call(obj, key)
  ) {
    const value = (obj as Record<string, unknown>)[key];
    return (value as T) ?? fallback;
  }
  return fallback;
}

export function buildBusinessProcessList(
  processGroups: Record<string, unknown[]>,
  processTitleList: string[]
): BusinessProcessType[] {
  const result: BusinessProcessType[] = [];

  Object.entries(processGroups).forEach(([key, steps]) => {
    const match = key.match(/^process(\d+)$/);
    if (!match) return;

    const index = parseInt(match[1], 10) - 1;
    const title = processTitleList[index];

    if (title && Array.isArray(steps)) {
      const castedSteps = steps.filter(
        (step): step is BusinessProcessItemType =>
          typeof step === "object" &&
          step !== null &&
          "title" in step &&
          "content" in step
      );

      result.push({
        title,
        steps: castedSteps,
      });
    }
  });

  return result;
}
