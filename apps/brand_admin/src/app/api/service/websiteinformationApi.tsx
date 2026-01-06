import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";

type InfoBase = {
  title: string; // 홈페이지 제목
  description: string; // 홈페이지 설명
  mainPhone: string; // 대표번호
  kakaoUrl: string; // 카카오톡 채널 주소
  email: string; // 이메일
  termsOfService: string; // 이용약관
  privacyPolicy: string; // 개인정보처리방침
  legalDisclaimer: string; // 면책공고
  emailNoCollectionAgreement: string; // 이메일무단수집거부
  representativeLawyerId: number; // 대표 변호사 seq
  adResponsibleLawyerId: number; // 광고책임 변호사 seq
  representativeLawyerName?: string;
  adResponsibleLawyerName?: string;
  status: string;
};

export const defaultWebsiteInfo: CreateWebsiteInformation = {
  title: "",
  description: "",
  mainPhone: "",
  kakaoUrl: "",
  email: "",
  termsOfService: "",
  privacyPolicy: "",
  legalDisclaimer: "",
  emailNoCollectionAgreement: "",
  representativeLawyerId: 0,
  adResponsibleLawyerId: 0,
  representativeLawyerName: "",
  adResponsibleLawyerName: "",
  status: "DISABLED",
};

export type CreateWebsiteInformation = InfoBase;
export type UpdateWebsiteInformation = InfoBase & {
  id: number;
};

export type ResponseWebsiteInformation = InfoBase & {
  id: number; // PK
  createAt?: Date;
  createId?: number;
  updateAt?: Date;
  updateId?: number;
  representativeLawyerName?: string;
  adResponsibleLawyerName?: string;
};

const BaseUrl = "/website_info";
const api = apiFetchFactory(`${BaseUrl}`);

/**
 * Website Information Select - 사이트 정보(공통) 조회
 */
export const findWebsiteInformationByAll = async (
  page: number = 0,
  size: number = 20
) => {
  return await api.get<{
    totalElements: number;
    content: ResponseWebsiteInformation[];
  }>(`?page=${page}&size=${size}&sort=${"id,desc"}`);
};

/**
 * Website Information Insert - 사이트 정보(공통) 등록
 * @param props
 */
export const createWebsiteInfo = async (props: CreateWebsiteInformation) => {
  return await api.post<ResponseWebsiteInformation>(props);
};

/**
 * Website Information Select - 사이트 정보(공통) 단건 조회
 * @param id
 */
export const selectWebsiteInfo = async (id: string) => {
  return await api.get<ResponseWebsiteInformation>(id);
};

/**
 * Website Information Update - 사이트 정보(공통) 단건 업데이트
 * @param props 업데이트 정보
 * @param id    seq
 */
export const updateWebsiteInfo = async (
  props: UpdateWebsiteInformation,
  id: number
) => {
  return await api.patch<ResponseWebsiteInformation>(id, props);
};

/**
 * 사이트 정보 일괄 삭제
 * @param ids
 */
export const websiteInfoDelete = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
