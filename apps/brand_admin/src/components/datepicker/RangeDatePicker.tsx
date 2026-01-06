import Calendar from "@/components/datepicker/Calendar";
import RadioTabs from "@/components/buttons/RadioTabs";
import React, { useEffect, useState } from "react";
import CheckBox from "@/components/inputs/CheckBox";

const timeRanges = [
  {
    id: "오늘",
    range: "today",
  },
  {
    id: "1주",
    range: "1week",
  },
  {
    id: "15일",
    range: "15days",
  },
  {
    id: "1개월",
    range: "1month",
  },
  {
    id: "3개월",
    range: "3months",
  },
  {
    id: "6개월",
    range: "6months",
  },
];

export type RangeDatePickerProps = {
  isTimePickerEnabled?: boolean;
  selectedPeriod?: boolean;
  isFixedForOneWeek?: boolean;
  startAt: Date | undefined;
  endAt: Date | undefined;
  setStartAt: (date: Date) => void;
  setEndAt: (date: Date) => void;
};

const ranges: Record<string, (date: Date) => void> = {
  today: () => {}, // 오늘
  "1week": (date) => date.setDate(date.getDate() - 7), // 7일 전
  "15days": (date) => date.setDate(date.getDate() - 15), // 15일 전
  "1month": (date) => date.setMonth(date.getMonth() - 1), // 1개월 전
  "3months": (date) => date.setMonth(date.getMonth() - 3), // 3개월 전
  "6months": (date) => date.setMonth(date.getMonth() - 6), // 6개월 전
};

/**
 * 주어진 조건에 따라 특정 날짜를 계산하는 함수.
 *
 * @param isFixed - `true`일 경우 시작 또는 종료 날짜를 1주 뒤로 고정.
 * @param type - 계산할 날짜의 종류. "start"는 시작 날짜, "end"는 종료 날짜를 의미.
 * @param range - 추가적인 날짜 계산 범위 (예: "oneWeekLater"). `ranges` 객체에서 해당 로직을 가져와 적용.
 *
 * @returns Date - 조건에 맞게 계산된 날짜 객체.
 */
const calculateDate = (
  isFixed: boolean,
  type: "start" | "end",
  range?: string
): Date => {
  const targetDate = new Date();
  targetDate.setHours(0, 0, 0, 0); // 시간 초기화

  if (range === "oneWeekLater" || isFixed) {
    return type === "end"
      ? new Date(targetDate.setDate(targetDate.getDate() + 7))
      : targetDate;
  } else if (range) ranges[range]?.(targetDate);

  return targetDate;
};

const RangeDatePicker = ({
  isTimePickerEnabled = false,
  selectedPeriod = false,
  isFixedForOneWeek = false,
  startAt,
  setStartAt,
  endAt,
  setEndAt,
}: RangeDatePickerProps) => {
  /**
   * 조회 기간
   */
  const [currentRange, setCurrentRange] = useState<string>(
    isTimePickerEnabled ? "today" : "1month"
  );
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  const startDate = startAt
    ? startAt
    : selectedPeriod
      ? undefined
      : calculateDate(isFixedForOneWeek, "start", currentRange);

  const endDate = endAt
    ? endAt
    : selectedPeriod
      ? undefined
      : calculateDate(isFixedForOneWeek, "end");

  // 조회 기간 클릭 핸들러
  const handleClickRange = (currentRange: string) => {
    setCurrentRange(currentRange);
    setStartAt(calculateDate(false, "start", currentRange));
    setEndAt(calculateDate(false, "end"));
  };

  return (
    <div className={`flex gap-[1rem] items-center`}>
      <Calendar
        setDate={startDate || undefined}
        name={`startAt`}
        isTimePickerEnabled={isTimePickerEnabled}
        disabled={isDisabled}
        onChange={(date) => {
          if (date) setStartAt(date);
        }}
        isClearable={false}
      />
      ~
      <Calendar
        setDate={endDate || undefined}
        name={`endAt`}
        isTimePickerEnabled={isTimePickerEnabled}
        disabled={isDisabled}
        onChange={(date) => {
          if (date) setEndAt(date);
        }}
        isClearable={false}
      />
      {selectedPeriod && (
        <RadioTabs
          datas={timeRanges}
          onClick={handleClickRange}
          className={`[&]:rounded-[2rem]`}
        />
      )}
      {isFixedForOneWeek && (
        <CheckBox
          items={[
            {
              id: "label",
              text: "시작일로부터 7일 간 노출",
            },
          ]}
          onClick={() => {
            setStartAt(calculateDate(true, "start", "oneWeekLater"));
            setEndAt(calculateDate(true, "end", "oneWeekLater"));

            setIsDisabled(!isDisabled);
          }}
        />
      )}
    </div>
  );
};

export default RangeDatePicker;
