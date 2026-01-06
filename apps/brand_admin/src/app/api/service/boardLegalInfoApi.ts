import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { BoardType } from "@/app/api/apiEnums";
import {
  BoardBase,
  PagingOptions,
  SaveBoard,
  SelectBoard,
  ServiceResponse,
} from "@/app/api/types";
import { BoardSearchParams } from "@/app/api/service/board/type";
import { convertDate } from "@/lib";
import { BoardBlogResponse } from "@/app/api/service/boardBlogApi";
import { apiFetch } from "@/app/api/ApiFetch";

/**
 * 법률 정보 board-content 정보
 */
export type LegalInfoContent = {
  /* 콘텐츠 타이틀 */
  contentTitle: string;
  /* 콘텐츠 설명 */
  contentSub: {
    title: string;
    content: string;
  }[];
};

export type BoardLegalInfoResponse = BoardBase<SelectBoard> & {
  contents?: { key: string; content: string }[];
};

export type BoardLegalInfoSave = Omit<BoardBase<SaveBoard>, "thumbnail"> & {
  /* 썸네일 이미지 업로드 */
  thumbnail?: File;
};

const BaseUrl = "/board";
const api = apiFetchFactory(`${BaseUrl}`);
const type = BoardType.LEGAL_INFO;

export const findBoardLegalInfoAll = async (
  paging: PagingOptions,
  conditions: BoardSearchParams = {}
) => {
  const baseParams = {
    page: paging.page,
    size: paging.size,
    type,
    sort: paging.sort?.trim() ? paging.sort : "id,desc",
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
  ).toString();

  return await api.get<{
    totalElements: number;
    content: BoardLegalInfoResponse[];
  }>(`?${queryString}`);
};

/**
 * 법률정보 게시글 단건조회
 */
export const findOneLegalInfo = async (id: number) => {
  return await api.get<BoardLegalInfoResponse>(id);
};

/**
 * 게시판 수정 - 법률정보
 * @param props
 */
export const UpdateLegalInfo = async (
  id: number,
  props: BoardLegalInfoSave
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
  })) as ServiceResponse<BoardBlogResponse>;
};

/**
 * 게시판 업로드 - 법률정보
 * @param props
 */
export const CreateLegalInfo = async (props: BoardLegalInfoSave) => {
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
  })) as ServiceResponse<BoardBlogResponse>;
};
