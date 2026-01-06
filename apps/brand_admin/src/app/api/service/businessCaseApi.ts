import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import {
  BoardBase,
  PagingOptions,
  resultHashtag,
  SaveBoard,
  SelectBoard,
  ServiceResponse,
} from "@/app/api/types";
import { convertDate } from "@/lib";
import { BoardType } from "@/app/api/apiEnums";
import { BoardBusinessSearchParams } from "@/app/api/service/boardBusinessCaseApi";
import { apiFetch } from "@/app/api/ApiFetch";

export type BusinessCaseContentType = {
  /* 업무사례 제목 */
  lawyerSearchReasonSectionTitle: string;

  /* 찾게 된 경위 */
  lawyerSearchReasonSectionSubContent: string[];

  /* 사건의 특징 */
  caseIssueSectionSubContent: string[];

  /* 조력 내용 */
  supportContentContent: string;

  /*
    1. 사건 결과
    2. 사건 결과 - 내용
   */
  caseResultInfo: string[];

  /* 사건 결과의 의의 */
  caseResultMeaningSectionContent: string;

  /* 판결문 이미지 */
  caseResultSectionImageUrl: string;
};

export type BoardBusinessResponse = BoardBase<SelectBoard> & {
  /* 순번 */
  no?: number;

  /* 언론보도 seq */
  id: number;

  /** 게시글 내용 */
  contents?: BusinessCaseContentType;

  /** 작성일(등록일) */
  createdAt: Date;

  /** 조회수 */
  hit: number;

  /* 해시태그 */
  hashTags?: resultHashtag[];

  /** 1차 업무분야 코드명 */
  parentCodeName: string;

  /** 2차 업무분야 코드명 */
  codeName: string;
};

export type BoardBusinessCaseSave = Omit<BoardBase<SaveBoard>, "thumbnail"> & {
  /* 썸네일 이미지 업로드 */
  thumbnail?: File;

  /* 판결문 이미지 */
  judgmentImage?: File;
};

const BaseUrl = "/board";
const api = apiFetchFactory(`${BaseUrl}`);
const type = BoardType.BUSINESS_CASE;

export const findBoardBusinessCaseByAll = async (
  paging: PagingOptions,
  conditions: BoardBusinessSearchParams = {}
) => {
  const baseParams = {
    page: paging.page,
    size: paging.size,
    type,
    sort: "id,desc",
    ...conditions,
  };

  const queryString = new URLSearchParams(
    Object.entries({
      ...baseParams,
      startAt: convertDate(baseParams?.startAt),
      endAt: convertDate(baseParams?.endAt),
    })
      .filter(([, v]) => v !== undefined && v !== "" && v !== null)
      .map(([k, v]) => [k, String(v)])
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return await api.get<{
    totalElements: number;
    content: BoardBusinessResponse[];
  }>(`?${queryString}`);
};

/**
 * 게시판 업로드 - 업무사례
 * @param props
 */
export const createBoardBusinessCase = async (props: BoardBusinessCaseSave) => {
  const formData = new FormData();
  const { judgmentImage, thumbnail, ...rest } = props;

  const createProps = {
    ...rest,
    type,
  };

  // 1. dto json 데이터
  formData.append(
    "boardSaveDto",
    new Blob([JSON.stringify(createProps)], { type: "application/json" })
  );

  // 2. 판결문(사건결과) 이미지 파일
  if (judgmentImage) {
    formData.append("judgmentImage", judgmentImage);
  }

  // 3. 썸네일 이미지
  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<BoardBusinessResponse>;
};

/**
 * 게시판 수정 - 업무사례
 * @param props
 */
export const updateBoardBusinessCase = async (
  id: number,
  props: BoardBusinessCaseSave
) => {
  const formData = new FormData();
  const { judgmentImage, thumbnail, ...rest } = props;

  const updatedProps = {
    ...rest,
    type,
  };

  // 1. dto json 데이터
  formData.append(
    "boardSaveDto",
    new Blob([JSON.stringify(updatedProps)], { type: "application/json" })
  );

  // 2. 판결문(사건결과) 이미지 파일
  if (judgmentImage) {
    formData.append("judgmentImage", judgmentImage);
  }

  // 3. 썸네일 이미지
  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<BoardBusinessResponse>;
};

/**
 * 업무분야 게시글 단건조회
 * @param id
 */
export const selectBoardBusinessCase = async (id: number) => {
  return await api.get<BoardBusinessResponse>(id);
};
