import {
  apiFetchFactory,
  MultiPartApiFetchFactory,
} from "@/app/api/ApiFetchFactory";
import { StaticImageData } from "next/image";
import { DataType } from "@/components/inputs";
import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";

export type BackgroundDTO = {
  /** 변호사 요약 인사말 */
  greetingSummary: string;

  /** 변호사 상세 인사말 */
  greetingDetails: string;

  /** 학력 */
  academic: string;

  /** 경력 */
  career: string;

  /** 주요 업무 실적 */
  performance: string;

  /** 논문 및 저서 */
  researchPapersAndPublications: string;

  /** 수상 실적 */
  awardsAndHonors: string;

  /** 자격 취득 */
  qualification: string;
};

export type Lawyer = {
  id: number;

  /** 변호사 이름 ex) 양동학, 허홍만, 변광호 */
  name: string;

  /** 변호사 영문명 ex) DongHak Yang, HongMan Ho, GuangHo Byeon */
  enName?: string;

  /** 구성원 구분 부모 */
  commonCodeMembershipClassificationParentId?: number;

  /** 구성원 구분 자식 */
  commonCodeMembershipClassificationChildId?: number;

  /** 수습 기간 (TRAINEE) */
  trainee?: "TRAINEE" | "EMPLOYEE"; // Enum 형태로 정의 가능

  /** 경력, 예: "형사20년" */
  career?: string;

  /** 대표 전문 직무 */
  professionalJob?: string;

  /** 경력 구분 */
  careerClassification?: number[];

  /** 협회등록 전문분야 */
  associationRegistrationSpecialization?: number[];

  /** 사법연수 기수 구분 및 순서, ex) 1, 2, 3... */
  judicialTrainingClass: number;

  /** 변호사 시험 기수 구분 및 순서, ex) 1, 2, 3... */
  barExamClass: number;

  /** 이메일 */
  email: string;

  /** 이메일 사용 여부 (ENABLED / DISABLED) */
  emailUseStatus?: "ENABLED" | "DISABLED"; // Enum 형태로 정의 가능

  /** 소속 지사 정보 (강남, 춘천, 부산 등등...) */
  branchInformation: number;

  /** 직위 분류(지사장, 부지사장 등등...) */
  commonCodeJobTitle?: number;

  /** 직위 공개 여부 ENABLED : 공개, DISABLED : 비공개 */
  jobTitleUseStatus?: "ENABLED" | "DISABLED";

  /** 상세 약력, 논문 및 저서, 수상실적, 인사말 JSON 데이터 */
  backgroundDTO: BackgroundDTO;

  /** 채용일 */
  dateOfEmployment?: Date | null;

  /** 입사일 */
  dateOfJoining?: Date | null;

  /** 퇴사일 */
  dateOfResignation?: Date | null;

  /** 생년월일 */
  dateOfBirth?: Date | null;

  /** 채용신고일 */
  employmentReportDate?: Date | null;

  /** 노출 사이트 */
  enabledCenter?: number[];

  /** 이미지 경로 */
  imagesUrl?: string | StaticImageData;

  /** 이미지명 */
  imagesName?: string;

  /** 노출 여부 (ENABLED: 노출, DISABLED: 비노출) */
  useStatus?: "ENABLED" | "DISABLED"; // Enum 형태로 정의 가능

  /** v업무 분야 */
  business?: number[];

  /** 수동 정렬 순서 */
  orderNumber?: number;

  /** 주요 구성원 활성화 */
  primaryLawyer: boolean;
};

export type InsertLawyer = Omit<Lawyer, "id">;

export type UpdateLawyer = Lawyer;

export type ResultLawyer = Lawyer;

const BaseUrl = "/lawyer";
const api = apiFetchFactory(BaseUrl);
const MultiPartApi = MultiPartApiFetchFactory(`${BaseUrl}/batch`);

export const LawyerSelect = async () => {
  return await api.get<ResultLawyer[]>();
};

export const LawyerSelectGroupByCenter = async (id: number) => {
  return await api.get<ResultLawyer[]>(id);
};

export const LawyerInsert = async (props: FormData) => {
  return await api.post<ResultLawyer>(props);
};

export const LawyerUpdate = async (id: number, props: UpdateLawyer) => {
  return await api.patch<ResultLawyer>(id, props);
};

//MultiPart
export const MultiPartLawyerInsert = async (props: FormData) => {
  return await MultiPartApi.post<ResultLawyer>(props);
};

export const MultiPartLawyerUpdate = async (id: number, props: FormData) => {
  return await MultiPartApi.patch(id, props);
};

/**
 * 변호사 Option data
 */
export const getLawyerOptions = async () => {
  return await api.get<DataType[]>("options");
};

/**
변호사 일관 삭제
 */
export const LawyerDeleteAll = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
