import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { StatusKey, StatusValue } from "@/constants/enums";
import { apiFetch } from "@/app/api/ApiFetch";
import { FileData, ServiceResponse } from "@/app/api/types";
import { CenterInformation } from "@/app/api/service/centerInformationApi";

// 공통 속성 타입 정의 (PK 제외)
type PopupBase = {
  id?: number | undefined; // PK
  title: string; // 제목
  centerSeq: number; // 노출 센터 seq
  status: StatusKey | StatusValue; // 상태
  orderNumber: number; // 노출순서
  startAt: Date; // 시작일
  endAt: Date; // 종료일
  urlLink?: string; // 링크
  file?: File; // 업로드 이미지
};

export type CreatePopup = PopupBase;
export type UpdatePopup = PopupBase;

// 서버에서 받는
export type ResponsePopup = PopupBase & {
  createAt?: Date;
  createId?: number;
  updateAt?: Date;
  updateId?: number;
  thumbnail?: FileData[];
  center?: CenterInformation;
};

/**
 * 상태 관리를 위한 default 객체
 */
// TODO 리팩토링 진행하면서 하드코딩 데이터 수정 필요, 센터(전체 유무 체크 필요)
const today = new Date();
today.setHours(0, 0, 0, 0);
export const defaultResultPopup: ResponsePopup = {
  title: "",
  centerSeq: 52,
  status: "DISABLED",
  startAt: today,
  endAt: today,
  urlLink: "",
  orderNumber: 0,
};

const BaseUrl = "/center/popup";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * Popup INSERT
 * @param props
 * @constructor
 */
export const PopupInsert = async (props: CreatePopup) => {
  const formData = new FormData();
  const { file, ...rest } = props;

  // 1. dto json 데이터
  formData.append(
    "dto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 업로드 파일
  if (file) {
    formData.append("file", file);
  }

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<ResponsePopup>;
};

/**
 * Popup Select - 전체 조회
 */
export const PopupSelect = async () => {
  return await api.get<ResponsePopup[]>();
};

/**
 * Popup Select - [ID] 단건 조회
 */
export const PopupSelectId = async (id?: number) => {
  return await api.get<ResponsePopup>(id || undefined); // 쿼리 파라미터 포함
};

/**
 * 팝업 순서 조회
 * @param orderNumber // 순서
 * @param center // 센터 유형
 * @constructor
 */
export const PopupSelectOrderNumber = async (
  orderNumber: number,
  center: number
) => {
  return (await apiFetch(`${BaseUrl}/${orderNumber}/${center}`, {
    method: "GET",
  })) as ServiceResponse<ResponsePopup[]>;
};

/**
 * Popup Update
 */
export const PopupUpdate = async (props: UpdatePopup, id: number) => {
  const formData = new FormData();
  const { file, ...rest } = props;

  // 1. dto json 데이터
  formData.append(
    "dto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 업로드 파일
  if (file) {
    formData.append("file", file);
  }

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<string>;
};

/**
 * Popup DELETE : 일괄 삭제
 */
export const PopupDelete = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
