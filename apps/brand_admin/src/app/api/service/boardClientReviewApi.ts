import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import {
  BoardBase,
  PagingOptions,
  SaveBoard,
  SelectBoard,
  ServiceResponse,
} from "@/app/api/types";
import { convertDate } from "@/lib";
import { BoardType } from "@/app/api/apiEnums";
import { BoardBusinessSearchParams } from "@/app/api/service/boardBusinessCaseApi";
import { apiFetch } from "@/app/api/ApiFetch";

export type ClientReviewContentType = {
  /** 의뢰인후기 타입 */
  clientReviewType: "편지" | "문자";

  /** 변호사를 찾게 된 경위 */
  lawyerSearchReasonSectionSubContent: string[];

  /** 주고받은 내용 */
  caseResultSectionContent: string[];

  /** 조력 내용 */
  supportContentSubContent: string[];
};

export type BoardClientReviewResponse = BoardBase<SelectBoard> & {
  /** 게시글 내용 */
  contents?: ClientReviewContentType;

  /** 1차 업무분야 코드명 */
  parentCodeName: string;

  /** 2차 업무분야 코드명 */
  codeName: string;
};

export type BoardClientReviewSave = Omit<BoardBase<SaveBoard>, "thumbnail"> & {
  /* 썸네일 이미지 업로드 */
  thumbnail?: File;
};

const BaseUrl = "/board";
const api = apiFetchFactory(`${BaseUrl}`);
const type = BoardType.CLIENT_REVIEW;

export const findBoardClientReviewByAll = async (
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
    content: BoardClientReviewResponse[];
  }>(`?${queryString}`);
};

/**
 * 게시판 업로드 - 의뢰인후기
 * @param props
 */
export const createBoardClientReview = async (props: BoardClientReviewSave) => {
  const formData = new FormData();

  const { thumbnail, ...rest } = props;

  const createProps = {
    ...rest,
    type,
  };

  // 1. dto json 데이터
  formData.append(
    "boardSaveDto",
    new Blob([JSON.stringify(createProps)], { type: "application/json" })
  );

  // 2. 썸네일 이미지
  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<BoardClientReviewResponse>;
};

/**
 * 게시판 수정 - 의뢰인후기
 * @param props
 */
export const updateBoardClientReview = async (
  id: number,
  props: BoardClientReviewSave
) => {
  const formData = new FormData();
  const { thumbnail, ...rest } = props;

  const updatedProps = {
    ...rest,
    type,
  };

  // 1. dto json 데이터
  formData.append(
    "boardSaveDto",
    new Blob([JSON.stringify(updatedProps)], { type: "application/json" })
  );

  // 2. 썸네일 이미지
  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<BoardClientReviewResponse>;
};

/**
 * 의뢰인후기 게시글 단건조회
 * @param id
 */
export const selectBoardClientReview = async (id: number) => {
  return await api.get<BoardClientReviewResponse>(id);
};
