import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { FileData, ServiceResponse } from "@/app/api/types";
import { apiFetch } from "../ApiFetch";
import { PagingProps } from "@/types/Pageable";

export type BoardBusinessCaseResultProps = {
  /** 업무분야 일련번호 */
  id: number;

  /** 게시글 제목 */
  title: string;

  /** 게시글 내용 */
  content: string;

  /* 설명 */
  description: string;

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

  /** 입장 */
  subTitle: string;

  /** 판결문 이미지 */
  judgmentImage?: FileData;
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

export type resultHashtag = {
  id: number;
  keyword: string;
};

export type BoardBusinessSaveApiProps = BoardSaveApiProps & {
  /* 업무분야 seq */
  businessCategoryId?: number;
  /* 이미지 업로드(컨텐츠 ) */
  uploadFile?: File;
  /* 등록된 이미지 */
  conceptImg?: string;
  // /* 결과 */
  // result?: string;
};

// TODO 임시 저장 TYPE 생성( 이미지만 업로드 )
export type BoardBusinessCaseTempSaveApiProps = {
  /* 게시글 제목 */
  title: string;
  /* 게시글 상세 콘텐츠 */
  boardContents: { key: string; content: string }[];
  /* 판결문 이미지 업로드 */
  uploadFile?: File;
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

const BaseUrl = "/board/businessCase";
const api = apiFetchFactory(`${BaseUrl}`);

export const findEmptyBusinessCategoryList = async () => {
  return await api.get<CommonCodeResultProps[]>("empty-code");
};

export const findBoardBusinessCaseByAll = async (
  page: number = 0,
  size: number = 50,
  conditions: BoardBusinessSearchParams = {}
) => {
  const baseParams = { page, size, sort: "id,desc", ...conditions };

  const queryString = new URLSearchParams(
    Object.entries({
      ...baseParams,
      startAt: formatDate(baseParams?.startAt),
      endAt: formatDate(baseParams?.endAt),
    })
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return await api.get<{
    totalElements: number;
    content: BoardBusinessCaseResultProps[];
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
  })) as ServiceResponse<BoardBusinessCaseResultProps>;
};

/**
 * 게시판 수정 - 업무사례 TODO 추후 수정 필요 (임시용)
 * @param props
 */
export const updateBoardBusinessCase = async (
  id: number,
  props: BoardBusinessCaseTempSaveApiProps
) => {
  const formData = new FormData();
  const { uploadFile, ...rest } = props;

  // // 1. dto json 데이터
  // formData.append(
  //   "boardBusinessSaveDto",
  //   new Blob([JSON.stringify(rest)], { type: "application/json" })
  // );
  console.log(rest);

  // 2. 업로드 파일
  if (uploadFile) {
    formData.append("uploadFile", uploadFile);
  }

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<BoardBusinessCaseResultProps>;
};

/**
 * 업무사례 게시글 페이징 조회
 * @param page
 * @param size
 */
export const selectBoardBusinessCase = async (page: number, size: number) => {
  return await api.get<PagingProps<BoardBusinessCaseResultProps>>(
    `?page=${page}&size=${size}`
  );
};

/**
 * 업무사례 게시글 단건조회
 */
export const findOneBoardBusinessCase = async (id: number) => {
  return await api.get<PagingProps<BoardBusinessCaseResultProps>>(id);
};

const formatDate = (date: Date | string | undefined) => {
  if (!date) return "";
  return typeof date === "string" ? date : date.toISOString().split("T")[0]; // yyyy-MM-dd
};
