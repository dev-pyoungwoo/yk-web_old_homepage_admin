import { CheckBoxDataType } from "@/components/inputs";

/**
 * 상태 ENUM 객체
 */
export const StatusTypes = {
  ENABLED: { value: "공개", numberKey: "1", useYnText: "사용", showYn: "공개" },
  DISABLED: {
    value: "비공개",
    numberKey: "2",
    useYnText: "미사용",
    showYn: "비공개",
  },
} as const;

// 타입 정의
export type StatusKey = keyof typeof StatusTypes; // "ENABLED" | "DISABLED"
export type StatusValue = (typeof StatusTypes)[StatusKey]["value"];

// value로 key값 추출
export const GetStatusKeyByValue = (value: string) => {
  return Object.entries(StatusTypes).find(
    ([, status]) => status.value === value
  )?.[0];
};

/**
 * 검색 필터 상태 체크박스의 초기 옵션 배열을 생성하는 함수입니다.
 * 전체, 노출, 미노출 데이터 생성
 * @param props useYn 사용 유무 :: true 시 노출 미노출 대신 공개 미공개로 생성
 * @constructor
 */
export const CreateInitialCheckboxOptions = (props?: { useYn: boolean }) => {
  const allValues = Object.keys(StatusTypes);

  return [
    { id: "ALL", text: "전체", checked: true, value: allValues },
    ...Object.entries(StatusTypes).map(([key, status]) => ({
      id: key === "ENABLED" ? 1 : 2,
      text: props?.useYn ? status.showYn : status.value, // props.useYn 값에 따라 text 동적할당
      checked: false,
      value: key,
    })),
  ];
};

/**
 * 노출여부 초기 데이터 생성 :: 상세페이지 Radio 버튼
 * 노출 | 미노출
 */
export const CheckData: CheckBoxDataType[] = Object.keys(StatusTypes).map(
  (key) => ({
    id: key,
    text: StatusTypes[key as keyof typeof StatusTypes].value,
  })
);
