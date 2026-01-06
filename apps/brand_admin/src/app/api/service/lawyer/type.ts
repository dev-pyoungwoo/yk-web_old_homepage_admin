import { z } from "zod";
import { StaticImageData } from "next/image";

// BackgroundDTO 스키마 정의
export const BackgroundDTOSchema = z.object({
  /** 변호사 요약 인사말 */
  greetingSummary: z.string(),

  /** 변호사 상세 인사말 */
  greetingDetails: z.string(),

  /** 학력 */
  academic: z.string(),

  /** 경력 */
  career: z.string(),

  /** 주요 업무 실적 */
  performance: z.string(),

  /** 논문 및 저서 */
  researchPapersAndPublications: z.string(),

  /** 수상 실적 */
  awardsAndHonors: z.string(),

  /** 자격 취득 */
  qualification: z.string()
});

// Lawyer 스키마 정의
export const LawyerSchema = z.object({
  id: z.number(),

  /** 변호사 이름 ex) 양동학, 허홍만, 변광호 */
  name: z.string(),

  /** 변호사 영문명 ex) DongHak Yang, HongMan Ho, GuangHo Byeon */
  enName: z.string().optional(),

  /** 구성원 구분 부모 */
  commonCodeMembershipClassificationParentId: z.number().optional(),

  /** 구성원 구분 자식 */
  commonCodeMembershipClassificationChildId: z.number().optional(),

  /** 수습 기간 (TRAINEE) */
  trainee: z.enum(["TRAINEE", "EMPLOYEE"]).optional(),

  /** 경력, 예: "형사20년" */
  career: z.string().optional(),

  /** 대표 전문 직무 */
  professionalJob: z.string().optional(),

  /** 경력 구분 */
  careerClassification: z.array(z.number()).optional(),

  /** 협회등록 전문분야 */
  associationRegistrationSpecialization: z.array(z.number()).optional(),

  /** 사법연수 기수 구분 및 순서, ex) 1, 2, 3... */
  judicialTrainingClass: z.number(),

  /** 변호사 시험 기수 구분 및 순서, ex) 1, 2, 3... */
  barExamClass: z.number(),

  /** 이메일 */
  email: z.string(),

  /** 이메일 사용 여부 (ENABLED / DISABLED) */
  emailUseStatus: z.enum(["ENABLED", "DISABLED"]).optional(),

  /** 소속 지사 정보 (강남, 춘천, 부산 등등...) */
  branchInformation: z.number(),

  /** 직위 분류(지사장, 부지사장 등등...) */
  commonCodeJobTitle: z.number().optional(),

  /** 직위 공개 여부 ENABLED : 공개, DISABLED : 비공개 */
  jobTitleUseStatus: z.enum(["ENABLED", "DISABLED"]).optional(),

  /** 상세 약력, 논문 및 저서, 수상실적, 인사말 JSON 데이터 */
  backgroundDTO: BackgroundDTOSchema,

  /** 채용일 */
  dateOfEmployment: z.date().optional(),

  /** 입사일 */
  dateOfJoining: z.date().optional(),

  /** 퇴사일 */
  dateOfResignation: z.date().optional(),

  /** 생년월일 */
  dateOfBirth: z.date().optional(),

  /** 채용신고일 */
  employmentReportDate: z.date().optional(),

  /** 노출 사이트 */
  enabledCenter: z.array(z.number()).optional(),

  /** 이미지 경로 */
  imagesUrl: z.union([z.string(), z.custom<StaticImageData>()]).optional(),

  /** 이미지명 */
  imagesName: z.string().optional(),

  /** 노출 여부 (ENABLED: 노출, DISABLED: 비노출) */
  useStatus: z.enum(["ENABLED", "DISABLED"]).optional(),

  /** 업무 분야 */
  business: z.array(z.number()).optional(),

  /** 수동 정렬 순서 */
  orderNumber: z.number().optional(),

  /** 주요 구성원 활성화 */
  primaryLawyer: z.boolean()
});

// 타입 추론을 위한 타입 정의
export type LawyerType = z.infer<typeof LawyerSchema>;
export type BackgroundDTOType = z.infer<typeof BackgroundDTOSchema>;

// Insert와 Update를 위한 스키마
export const InsertLawyerSchema = LawyerSchema.omit({ id: true });
export const UpdateLawyerSchema = LawyerSchema;
export const ResultLawyerSchema = LawyerSchema;

export type InsertLawyerType = z.infer<typeof InsertLawyerSchema>;
export type UpdateLawyerType = z.infer<typeof UpdateLawyerSchema>;
export type ResultLawyerType = z.infer<typeof ResultLawyerSchema>;
