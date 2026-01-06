import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { FileData, PagingOptions, ServiceResponse } from "@/app/api/types";
import { apiFetch } from "../ApiFetch";
import { convertDate } from "@/lib";

export type BoardBusinessResultProps = {
  /** 업무분야 일련번호 */
  id: number;

  /** 게시글 제목 */
  title: string;

  /** 게시글 내용 */
  content: string;

  /** 상태(노출여부) */
  status: string;

  /** 작성일(등록일) */
  createdAt: Date;

  /** 조회수 */
  hit: number;

  /** 1차 업무분야 코드명 */
  parentCodeName: string;

  /** 2차 업무분야 코드명 */
  codeName: string;

  /** 2차 업무분야 코드 */
  codeId: number;

  /** 입장 */
  subTitle: string;

  /** 입장 */
  conceptImg?: FileData;

  process: object;
};

export type BusinessProcessType = {
  title: string;
  steps: BusinessProcessItemType[];
};

export type BusinessProcessItemType = {
  title: string;
  content: string;
};

/* 업무 프로세스 저장용 객체 */
export type CreateBusinessProcess = {
  businessCategorySeq: number;
  type: string;
  title: string;
  content: string;
};

/* 게시글 생성 공통 */
export type BoardSaveApiProps = {
  /* 메타 태그 - 타이틀 */
  metaTitle: string;
  /* 메타 태그 - 설명 */
  metaDescription: string;
  /* 메타 태그 - 키워드 */
  metaKeywords: string;
  /* 게시글 제목 */
  title: string;
  /* 게시글 설명 */
  description: string;
  /* 게시글 상세 콘텐츠 */
  boardContents: { key: string; content: string }[];
  /* 관련 업무분야*/
  businessCategoryIds: number[];
  /* 해시태그( 검색 키워드 ) */
  hashTags: string[];
  /* 노출 센터 정보 */
  centerSeq?: number;
  /* 노출여부 */
  status: string;
};

export type BoardBusinessSaveApiProps = BoardSaveApiProps & {
  /* 업무분야 seq */
  businessCategoryId?: number;
  /* 프로세스 */
  process: CreateBusinessProcess[];
  /* 이미지 업로드(컨텐츠 ) */
  uploadFile?: File;
  /* 등록된 이미지 */
  conceptImg?: string;
  // /* 결과 */
  // result?: string;
};

/**
 * 검색 타입
 */
export type BoardBusinessSearchParams = {
  states?: (string | number)[] | undefined;
  selectColumn?: string | number | undefined | null;
  keyword?: string;
  startAt?: Date;
  endAt?: Date;
  categoryDepth1?: string;
  categoryDepth2?: string;
};

const BaseUrl = "/board/business";
const api = apiFetchFactory(`${BaseUrl}`);

export const findEmptyBusinessCategoryList = async () => {
  return await api.get<CommonCodeResultProps[]>("empty-code");
};

export const findBoardBusinessByAll = async (
  paging: PagingOptions,
  conditions: BoardBusinessSearchParams = {}
) => {
  const baseParams = {
    page: paging.page,
    size: paging.size,
    // type,
    sort: paging.sort?.trim() ? paging.sort : "id,desc",
    ...conditions,
  };

  const queryString = new URLSearchParams(
    Object.entries({
      ...baseParams,
      startAt: convertDate(baseParams?.startAt),
      endAt: convertDate(baseParams?.endAt),
    })
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return await api.get<{
    totalElements: number;
    content: BoardBusinessResultProps[];
  }>(`?${queryString}`);
};

/**
 * 게시판 업로드 - 업무분야
 * @param props
 */
export const createBoardBusinessCategory = async (
  props: BoardBusinessSaveApiProps
) => {
  const formData = new FormData();
  const { uploadFile, ...rest } = props;

  // 1. dto json 데이터
  formData.append(
    "boardBusinessSaveDto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 업로드 파일
  if (uploadFile) {
    formData.append("uploadFile", uploadFile);
  }

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<BoardBusinessResultProps>;
};

/**
 * 게시판 수정 - 업무분야
 * @param props
 */
export const updateBoardBusinessCategory = async (
  id: number,
  props: BoardBusinessSaveApiProps
) => {
  const formData = new FormData();
  const { uploadFile, ...rest } = props;

  // 1. dto json 데이터
  formData.append(
    "boardBusinessSaveDto",
    new Blob([JSON.stringify(rest)], { type: "application/json" })
  );

  // 2. 업로드 파일
  if (uploadFile) {
    formData.append("uploadFile", uploadFile);
  }

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<BoardBusinessResultProps>;
};

/**
 * 업무분야 게시글 단건조회
 * @param id
 */
export const selectBoardBusinessCategory = async (id: string) => {
  return await api.get<BoardBusinessResultProps>(id);
};
