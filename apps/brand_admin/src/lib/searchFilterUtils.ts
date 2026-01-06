import { CheckBoxDataType, DataType } from "@/components/inputs/types";

/**
 * 체크박스 상태를 업데이트하는 Utility 함수
 * @param id - 변경된 체크박스의 ID값
 * @param checked - 변경된 체크박스의 현재 상태
 * @param prevState - 이전 상태 배열
 * @returns 업데이트된 상태 배열
 */
export const UpdateCheckboxState = (
  id: DataType["id"],
  checked: boolean | undefined,
  prevState: CheckBoxDataType[]
): CheckBoxDataType[] => {
  return prevState.map((filter) => {
    // 1. id가 "ALL"이고 체크 상태가 true일 때: 나머지는 전부 unchecked
    if (id === "ALL" && checked) {
      return { ...filter, checked: filter.id === "ALL" }; // ALL만 체크
    }

    // 2. 다른 항목을 체크할 경우: "ALL"의 체크 상태를 false로 설정
    if (filter.id === "ALL") {
      return { ...filter, checked: false }; // ALL은 항상 false
    }

    // 3. 기본 조건: 선택된 id의 체크 상태를 업데이트
    return filter.id === id ? { ...filter, checked } : filter;
  });
};

/**
 * 선택된 값 가져오기 ( CHECK BOX )
 * @param data
 * @constructor
 */
export const GetSelectedValues = (data: DataType[]) => {
  return data.filter((item) => item.checked).map((item) => item.value);
};
