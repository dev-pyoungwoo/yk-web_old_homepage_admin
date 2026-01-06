import { StatusKey, StatusValue } from "@/constants/enums";
import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { FileData, ServiceResponse } from "@/app/api/types";
import { apiFetch } from "@/app/api/ApiFetch";
import { ResponsePopup } from "@/app/api/service/popupApi";
import { CenterInformation } from "@/app/api/service/centerInformationApi";

// 공통 속성 타입 정의 (PK 제외)
type BannerBase = {
  id?: number; // PK
  title: string; // 제목
  centerSeq: number; // 센터 seq
  status: StatusKey | StatusValue; // 상태
  orderNumber: number; // 노출순서
  startAt: Date; // 시작일
  endAt: Date; // 종료일
  urlLink?: string; // 링크
  pcImg?: File; // PC IMG 업로드 객체
  moImg?: File; // Mobile IMG 업로드 객체
  bannerType: string; // 배너 타입
};

export type CreateBanner = BannerBase;
export type UpdateBanner = BannerBase;

export type ResultBanner = BannerBase & {
  createAt?: Date;
  createId?: number;
  updateAt?: Date;
  updateId?: number;
  thumbnail?: FileData[]; // 업로드 이미지_PC
  thumbnailMobile?: FileData[]; // 업로드 이미지_MOBILE
  center?: CenterInformation;
};

/**
 * 상태 관리를 위한 default 객체
 */
const today = new Date();
today.setHours(0, 0, 0, 0);
export const defaultResultBanner: ResultBanner = {
  title: "",
  centerSeq: 0,
  status: "DISABLED",
  startAt: today,
  endAt: today,
  urlLink: "",
  orderNumber: 0,
  bannerType: "FOOTER_STRIP",
};

const BaseUrl = "/center/banner";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * 배너 이미지 SELECT - 전체 조회
 */
export const BannerSelect = async () => {
  return await api.get<ResultBanner[]>();
};

/**
 * 배너 노출 순서 조회
 * @param orderNumber // 순서
 * @param center // 센터 유형
 * @constructor
 */
export const BannerSelectOrderNumber = async (
  orderNumber: number,
  center: number
) => {
  return (await apiFetch(`${BaseUrl}/${orderNumber}/${center}`, {
    method: "GET",
  })) as ServiceResponse<ResultBanner>;
};

/**
 * 배너 단건 조회
 * @param id      배너 데이터 PK
 * @constructor
 */
export const BannerSelectId = async (id?: number) => {
  return await api.get<ResultBanner>(id || undefined);
};

/**
 * 배너 등록
 * @param props   등록 데이터
 * @constructor
 */
export const BannerInsert = async (props: CreateBanner) => {
  const formData = new FormData();
  const { pcImg, moImg, ...rest } = props;

  // 1. dto json 데이터
  formData.append(
    "dto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 업로드 파일 - pc image
  if (pcImg) formData.append("pcImg", pcImg);

  // 3. 업로드 파일 - mobile image
  if (moImg) formData.append("moImg", moImg);

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<ResponsePopup>;
};

/**
 * 배너 수정
 * @param props   수정 데이터
 * @param id      PK
 * @constructor
 */
export const BannerUpdate = async (props: UpdateBanner, id: number) => {
  const formData = new FormData();
  const { pcImg, moImg, ...rest } = props;

  // 1. dto json 데이터
  formData.append(
    "dto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 업로드 파일 - pc image
  if (pcImg) formData.append("pcImg", pcImg);

  // 3. 업로드 파일 - mobile image
  if (moImg) formData.append("moImg", moImg);

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<ResponsePopup>;
};

/**
 * 배너 일괄 삭제
 * @param ids   PK []
 * @constructor
 */
export const BannerDelete = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
