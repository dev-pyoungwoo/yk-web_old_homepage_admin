import { endOfDay, Interval, isWithinInterval, startOfDay } from "date-fns";
import { format, toZonedTime } from "date-fns-tz";

/**
 * 검색 기준(시작~종료)과 데이터 노출 기간(시작~종료)이 겹치는지 확인
 * @param searchStart 검색 시작일 (Date)
 * @param searchEnd 검색 종료일 (Date)
 * @param dataStart 데이터 노출 시작일 (Date)
 * @param dataEnd 데이터 노출 종료일 (Date)
 */
export const isDateInRange = (
  searchStart: Date,
  searchEnd: Date,
  dataStart: Date,
  dataEnd: Date
): boolean => {
  const searchRange: Interval = {
    start: startOfDay(searchStart),
    end: endOfDay(searchEnd),
  };
  return (
    isWithinInterval(dataStart, searchRange) || // 데이터 시작일 포함 여부
    isWithinInterval(dataEnd, searchRange) || // 데이터 종료일 포함 여부
    (dataStart < searchRange.start && dataEnd > searchRange.end)
  );
};

/**
 * 날짜 데이터 format
 * "2025.07.09 09:30"
 * "2025.07.09"
 * @param input
 * @param isTimePickerEnabled
 */
export const formatDate = (
  input: Date | string | undefined,
  isTimePickerEnabled: boolean
): string => {
  if (!input) return "";

  const timeZone = "Asia/Seoul";
  const dateObj = typeof input === "string" ? new Date(input) : input;
  const zonedDate = toZonedTime(dateObj, timeZone);

  return format(
    zonedDate,
    isTimePickerEnabled ? "yyyy. MM. dd HH:mm" : "yyyy. MM. dd",
    { timeZone }
  );
};

/**
 * "yyyy.MM.dd" 형식으로 날짜 반환
 * @param input Date | string | undefined
 */
export const formatDateOnly = (input: Date | string | undefined): string => {
  if (!input) return "";

  const timeZone = "Asia/Seoul";
  const dateObj = typeof input === "string" ? new Date(input) : input;
  const zonedDate = toZonedTime(dateObj, timeZone);

  return format(zonedDate, "yyyy.MM.dd", { timeZone });
};

/**
 * 시간 변경 함수
 * "2025-07-09"
 * @param date
 */
export const convertDate = (date: Date | string | undefined) => {
  if (!date) return "";

  if (typeof date === "string") return date;

  // 한국 시간대 기준으로 변환
  const timeZone = "Asia/Seoul";
  const zonedDate = toZonedTime(date, timeZone);

  return format(zonedDate, "yyyy-MM-dd", { timeZone });
};

/**
 * 날짜 입력폼으로 변환해주는 함수
 * return : "YYYY. MM. DD" 또는 "YYYY. MM. DD mm:ss
 * @param input
 */
export function normalizeDateInput(input: string): string | null {
  const onlyDigits = input.replace(/\D/g, ""); // 숫자만 추출

  if (onlyDigits.length === 8) {
    // YYYYMMDD
    return `${onlyDigits.slice(0, 4)}.${onlyDigits.slice(4, 6)}.${onlyDigits.slice(6, 8)}`;
  }

  if (onlyDigits.length === 12) {
    // YYYYMMDDHHmm
    return `${onlyDigits.slice(0, 4)}.${onlyDigits.slice(4, 6)}.${onlyDigits.slice(6, 8)} ${onlyDigits.slice(8, 10)}:${onlyDigits.slice(10, 12)}`;
  }

  return null;
}

/**
 * 날짜 검증 + 변환
 * @param raw
 */
export function normalizeAndValidate(raw: string): string | null {
  // 먼저 기존 함수에게 맡겨서 포매팅만 얻는다
  const formatted = normalizeDateInput(raw);
  if (!formatted) return null; // 길이 안 맞으면 바로 탈락

  // ── 여기서부터는 '검증' 단계 ──
  const [datePart, timePart] = formatted.split(" ");
  const [yyyy, mm, dd] = datePart.split(".").map(Number);
  const [hh = 0, mi = 0] = (timePart ? timePart.split(":") : []).map(Number);

  // 범위 체크 (더 가벼운 if)
  if (
    mm < 1 ||
    mm > 12 ||
    dd < 1 ||
    dd > 31 ||
    hh < 0 ||
    hh > 23 ||
    mi < 0 ||
    mi > 59
  )
    return null;

  // 실제 존재 날짜인지 확인
  const date = new Date(yyyy, mm - 1, dd, hh, mi);
  if (
    date.getFullYear() !== yyyy ||
    date.getMonth() !== mm - 1 ||
    date.getDate() !== dd
  )
    return null;

  // 통과! 필요 없으면 그냥 formatted 반환
  return formatted;
}

/**
 * 실시간 입력값 변환.
 */
export function formatPartial(d: string, withTime = false): string {
  const parts = [
    d.slice(0, 4), // YYYY
    d.slice(4, 6), // MM
    d.slice(6, 8), // DD
    withTime ? d.slice(8, 10) : "", // HH
    withTime ? d.slice(10, 12) : "", // mm
  ];

  const date = parts.slice(0, 3).filter(Boolean).join("."); // YYYY.MM.DD
  const time = parts.slice(3).filter(Boolean).join(":"); // HH:mm

  return [date, time].filter(Boolean).join(" ");
}
