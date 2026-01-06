/**
 * 지역 ENUM 객체
 */
export const Region = {
  SEOUL: { value: "서울" },
  INCHEON: { value: "인천" },
  DAEJEON: { value: "대전" },
  GWANGJU: { value: "광주" },
  DAEGU: { value: "대구" },
  BUSAN: { value: "부산" },
  ULSAN: { value: "울산" },
  BUCHEON: { value: "부천" },
  JEJU: { value: "제주" },
  GYEONGGI_SOUTH: { value: "경기 남부" },
  GYEONGGI_NORTH: { value: "경기 북부" },
  GANGWON: { value: "강원" },
  CHUNGBUK: { value: "충북" },
  JEONBUK: { value: "전북" },
  GYEONGBUK: { value: "경북" },
  CHUNGNAM: { value: "충남" },
  GYEONGNAM: { value: "경남" },
  JEONNAM: { value: "전남" },
};

export type RegionKey = keyof typeof Region;
export type RegionValue = (typeof Region)[RegionKey]["value"];

/**
 * 검색 필터 상태 체크박스의 초기 옵션 배열을 생성하는 함수입니다.
 * ENUM 타입 개수(지역 수)만큼 체크박스 생성
 * @constructor
 */
export const CreateInitialRegionCheckboxOptions = () => {
  const allValues = Object.keys(Region);

  return [
    { id: "ALL", text: "전체", checked: true, value: allValues },
    ...Object.entries(Region).map(([key, { value }]) => ({
      id: key,
      text: value,
      checked: false,
      value: key,
    })),
  ];
};
