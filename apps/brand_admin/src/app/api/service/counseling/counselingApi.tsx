// "use server";
import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { convertDate } from "@/lib";

export interface Counseling {
  id: number;

  /** 상담 페이지 타입(페이지별 상담, 1:1 상담) */
  counselingPageType:
    | "COUNSELING_PAGE"
    | "COUNSELING_PERSON"
    | "COUNSELING_REQUEST";

  /** 지역 */
  regionCode:
    | "SEOUL"
    | "INCHEON"
    | "DAEJEON"
    | "GWANGJU"
    | "DAEGU"
    | "BUSAN"
    | "ULSAN"
    | "BUCHEON"
    | "JEJU"
    | "GYEONGGI_SOUTH"
    | "GYEONGGI_NORTH"
    | "GANGWON"
    | "CHUNGBUK"
    | "JEONBUK"
    | "GYEONGBUK"
    | "CHUNGNAM"
    | "GYEONGNAM"
    | "JEONNAM";

  /** 상담 타입 ex) 1:1상담, 화상 상담, 전화 상담 등등 */
  counselingType:
    | "PHONE"
    | "VIDEO"
    | "IN_PERSON"
    | "PREMIUM"
    | "REALTIME"
    | "SIMPLE"
    | "RESERVATION"
    | "BANNER";

  /** 상담 상태 ex) 대기중, 예약완료, 부재 등등 */
  counselingStatus:
    | "PENDING"
    | "RESERVED"
    | "CANCELED"
    | "COMPLETED"
    | "NO_RESPONSE";

  /** 메뉴 아이디 */
  menuId: number;

  /** 이름 */
  name: string;

  /** 내용 */
  content: string;

  /** 전화번호 */
  phone: string;

  /** 상담분야(업무분야 1차) */
  businessParentId: number;

  /** 상담분야(업무분야 2차) */
  businessChildId: number;

  /** 개인정보 보호 동의 */
  privacy: string;

  /** 문의페이지 */
  url: string;

  /** 문의 코드 */
  code: string;

  /** 유입경로 */
  inflowPath: string;

  /** 결제 금액 */
  price: number;

  /** 상담사 */
  counselorName: string;

  /** 메모 */
  memo: string;
}

export type InsertCounseling = Omit<Counseling, "id">;

export type UpdateCounseling = Counseling;

export type ResultCounseling = Counseling;

const api = apiFetchFactory("/counseling");

export const CounselingSelect = async (couselingType: string) => {
  return await api.get<ResultCounseling[]>(couselingType);
};

export const CounselingSelectById = async (id: number) => {
  return await api.get<ResultCounseling>(id);
};

export const CounselingUpdate = async (id: number, props: UpdateCounseling) => {
  return await api.patch<ResultCounseling>(id, props);
};

/**
 * 검색 타입
 */
export type CounselingSearchParams = {
  states?: (string | number)[] | undefined;
  selectColumn?: string | number | undefined | null;
  keyword?: string | undefined | null;
  startAt?: Date;
  endAt?: Date;
};

export type CounselingPageResponse = {
  totalElements: number;
  content: ResultCounseling[];
};

export const findCounselingByAll = async (
  page: number = 0,
  size: number = 50,
  type: string | undefined,
  conditions: CounselingSearchParams = {}
) => {
  const baseParams = { page, size, type, sort: "id,desc", ...conditions };

  const queryString = new URLSearchParams(
    Object.entries({
      ...baseParams,
      startAt: convertDate(baseParams?.startAt),
      endAt: convertDate(baseParams?.endAt),
    })
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

  const data = api.get<CounselingPageResponse>(`?${queryString}`);

  console.log(data);

  return data;
};
