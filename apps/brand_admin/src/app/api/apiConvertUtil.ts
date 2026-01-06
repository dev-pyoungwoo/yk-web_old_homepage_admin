const DateTypeRegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?$/;

// UTC -> 한국시간으로 변경
const getUtcToKoreaTime = (date: Date) => {
  date.setTime(date.getTime() + 9 * 60 * 60 * 1000);
  return date.toJSON();
};

// UTC -> 문자열을 한국시간으로 변환
const ApiDateStringTypeConvert = (v: string) =>
  DateTypeRegExp.test(v) ? getUtcToKoreaTime(new Date(v)) : v;

// UTC -> Date 객체를 한국 시간으로 변환
const ApiDateTypeConvert = (v: Date) => getUtcToKoreaTime(v);

export const ApiConvertUtil = (key: string, value: unknown) => {
  if (typeof value === "string") return ApiDateStringTypeConvert(value);
  else if (value instanceof Date) return ApiDateTypeConvert(value);
  return value;
};
