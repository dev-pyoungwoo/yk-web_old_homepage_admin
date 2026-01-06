import {
  apiFetchFactory,
  MultiPartApiFetchFactory,
} from "@/app/api/ApiFetchFactory";
import { apiFetch } from "@/app/api/ApiFetch";
import { TagSavePayload } from "@/app/meta-scripts/type";

/* ============================================
 * Common / Base DTOs
 * ============================================ */

/**
 * 파일 정보 응답 DTO
 */
export interface FileResponseDTO {
  /** 파일 그룹 ID */
  groupId: number;
  /** 파일명 */
  name: string;
  /** 파일 경로 */
  path: string;
  /** 원본 파일명 */
  originalFileName: string;
  /** 모바일 여부 */
  isMobile: boolean;
}

/**
 * 메타 태그 DTO
 */
export interface MetaDTO {
  /** head 내부에 삽입될 태그 배열 */
  head: string[];
  /** body 내부에 삽입될 태그 배열 */
  body: string[];
}

/**
 * 감사 정보 (생성/수정 정보)
 */
export interface AuditInfo {
  /** 생성일시 */
  createdAt: string;
  /** 생성자 ID */
  createId: number;
  /** 수정일시 */
  updatedAt: string;
  /** 수정자 ID */
  updateId: number;
}

/* ============================================
 * SNS DTOs
 * ============================================ */

/**
 * SNS 기본 정보
 */
interface SnsBase {
  /** SNS 타입 (카카오톡, 네이버, 인스타그램 등) */
  snsType: string;
  /** SNS URL */
  url: string;
  /** 노출 순서 */
  orderNumber: number;
}

/**
 * SNS 정보 응답 DTO
 */
export interface SnsResponseDTO extends SnsBase {
  /** SNS ID */
  id?: number;
  /** SNS 아이콘 */
  icon?: FileResponseDTO;
}

/**
 * SNS 저장 DTO (등록/수정 시 사용)
 */
export interface SnsSaveDTO extends SnsBase {
  /** SNS ID (수정 시 필수) */
  id?: number;
  /** SNS 아이콘 파일 */
  icon?: File;
}

/* ============================================
 * Center Information DTOs
 * ============================================ */

/**
 * 센터 정보 기본 필드
 */
interface CenterInformationBase {
  /** 센터 이름 */
  centerName: string;
  /** 센터 설명 (최대 500자) */
  description?: string;
  /** 도메인 URL (최대 500자) */
  domainLink?: string;
  /** 상태(사용여부) - ENABLED | DISABLED */
  status?: "ENABLED" | "DISABLED";
  /** 노출 순서 */
  orderNumber?: number;
  /** 공통코드(업무분야) seq */
  businessCategoryId?: number;
  /** SNS 정보 목록 */
  snsList?: SnsSaveDTO[];
  /** SEO 정보 */
  meta?: string;
}

/**
 * 센터 등록 DTO
 */
export type CenterInformationInsertDTO = CenterInformationBase;

/**
 * 센터 수정 DTO
 */
export type CenterInformationUpdateDTO = CenterInformationBase;

/**
 * 센터 정보 응답 DTO
 */
export interface CenterInformationResponseDTO extends AuditInfo {
  /** 센터 일련번호 */
  id: number;
  /** 센터 이름 */
  name: string;
  /** 센터 설명 */
  description: string;
  /** 도메인 URL */
  domainLink: string;
  /** 상태(사용여부) - ENABLED | DISABLED */
  status: "ENABLED" | "DISABLED";
  /** 노출 순서 */
  orderNumber: number;
  /** 삭제 여부 */
  deleted: boolean;
  /** 센터 CI 이미지 */
  CenterCiImage?: FileResponseDTO;
  /** 업무분야 seq */
  businessCategoryId: number;
  /** SNS 정보 목록 */
  snsList: SnsResponseDTO[];
  /** SEO 정보 (JSON 문자열) */
  meta: string;
}

/* ============================================
 * API Factory
 * ============================================ */

const api = apiFetchFactory("/center_information");
const multipartApi = MultiPartApiFetchFactory("/center_information");

/* ============================================
 * 조회 APIs
 * ============================================ */

/**
 * 센터 정보 전체 조회
 * @returns 센터 정보 목록
 */
export const CenterInformationSelect = async () => {
  return await api.get<CenterInformationResponseDTO[]>();
};

/**
 * 센터 정보 단건 조회
 * @param id 센터 ID
 * @returns 센터 정보 상세
 */
export const CenterInformationSelectById = async (id: number) => {
  return await api.get<CenterInformationResponseDTO>(id);
};

/**
 * 센터 select box options (전체 포함)
 * @returns Select box용 옵션 배열
 */
export const CenterOptions = async () => {
  const centerData = await CenterInformationSelect();
  return [
    // { id: null, text: "전체" }, // 필요시 주석 해제
    ...centerData.data
      .filter((data) => data.status === "ENABLED")
      .map((center) => ({
        id: center.id,
        text: center.name,
      })),
  ];
};

/**
 * 센터 select box options (전체 옵션 없음)
 * @returns Select box용 옵션 배열
 */
export const CenterOptionsWithoutAll = async () => {
  const centerData = await CenterInformationSelect();
  return centerData.data
    .filter((data) => data.status === "ENABLED")
    .map((center) => ({
      id: center.id,
      text: center.name,
    }));
};

/**
 * 센터 Meta / Script 태그 조회
 * @param id 센터 ID
 * @returns 메타 정보 (JSON 문자열)
 */
export const findCenterTagsById = async (id: number) => {
  const centerData = await CenterInformationSelectById(id);
  if (centerData.data) {
    return centerData.data.meta;
  }
  return null;
};

/* ============================================
 * 등록/수정/삭제 APIs
 * ============================================ */

/**
 * 센터 정보 등록
 * @param dto 센터 등록 DTO
 * @param ciImg 센터 CI 이미지 파일 (선택)
 * @returns 등록된 센터 정보
 */
export const CenterInformationInsert = async (
  dto: CenterInformationInsertDTO,
  ciImg?: File
) => {
  const formData = new FormData();

  // DTO를 JSON Blob으로 추가
  const dtoBlob = new Blob([JSON.stringify(dto)], {
    type: "application/json",
  });
  formData.append("dto", dtoBlob);

  // CI 이미지 파일 추가 (있는 경우)
  if (ciImg) {
    formData.append("ciImg", ciImg);
  }

  return await multipartApi.post<CenterInformationResponseDTO>(formData);
};

/**
 * 센터 정보 수정
 * @param id 센터 ID
 * @param dto 센터 수정 DTO
 * @param ciImg 센터 CI 이미지 파일 (선택)
 * @returns 수정된 센터 정보
 */
export const CenterInformationUpdate = async (
  id: number,
  dto: CenterInformationUpdateDTO,
  ciImg?: File
) => {
  const formData = new FormData();

  // DTO를 JSON Blob으로 추가
  const dtoBlob = new Blob([JSON.stringify(dto)], {
    type: "application/json",
  });
  formData.append("dto", dtoBlob);

  // CI 이미지 파일 추가 (있는 경우)
  if (ciImg) {
    formData.append("ciImg", ciImg);
  }

  return await multipartApi.patch<CenterInformationResponseDTO>(id, formData);
};

/**
 * 센터 일괄 삭제
 * @param ids 삭제할 센터 ID 배열
 * @returns 삭제 완료 메시지
 */
export const CenterInformationDelete = async (ids: number[]) => {
  return await apiFetch("/center_information", {
    method: "DELETE",
    body: JSON.stringify(ids),
  });
};

/* ============================================
 * 메타 정보 관리 APIs
 * ============================================ */

/**
 * 센터 메타 정보 수정
 * @param id 센터 ID
 * @param metaDTO 메타 태그 정보
 * @returns 수정된 센터 정보
 */
export const centerMetaUpdate = async (id: number, metaDTO: MetaDTO) => {
  const metaApi = apiFetchFactory("/center_information/meta");
  return await metaApi.patch<CenterInformationResponseDTO>(id, metaDTO);
};

/**
 * 센터 메타 태그 업데이트 (레거시)
 * @deprecated centerMetaUpdate 사용 권장
 * @param id 센터 ID
 * @param meta 메타 태그 정보
 * @returns 수정된 센터 정보
 */
export const centerTagsUpdate = async (id: number, meta: TagSavePayload) => {
  const metaApi = apiFetchFactory("/center_information/meta");
  return await metaApi.patch<CenterInformationResponseDTO>(id, meta);
};
