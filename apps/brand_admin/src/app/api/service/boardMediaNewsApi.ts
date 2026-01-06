import {
  BoardBase,
  PagingOptions,
  SaveBoard,
  SelectBoard,
  ServiceResponse,
} from "@/app/api/types";
import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { convertDate } from "@/lib";
import { apiFetch } from "@/app/api/ApiFetch";
import { BoardType } from "@/app/api/apiEnums";
import { BoardSearchParams } from "@/app/api/service/board/type";

type MediaNewsContentType = {
  /* 기자 및 이메일 */
  reporterInfo: string;

  /* 언론보도 요약 html */
  headlineSummary: string;

  /* 언론보도 전문보기 URL */
  originalUrl: string;

  /* 언론보도 등록일 */
  publishedDate: string;
};

type SubType = {
  /* pk */
  id: number;

  /* groupCode */
  groupCode: string;

  /* 이름 */
  name: string;

  /* 부모 seq */
  parentId: number;

  /* 부제목 */
  subTitle: string;
};

export type BoardMediaNewsResponse = BoardBase<SelectBoard> & {
  /** 게시글 내용 */
  contents?: MediaNewsContentType;

  /* 서브타입 이름 */
  subTypeName?: string;

  /* 서브타입 - 분류(기사, 방송출연, 인터뷰, 자문) */
  subType?: SubType;

  publishedAt?: Date;
};

export type BoardMediaNewsSave = Omit<BoardBase<SaveBoard>, "thumbnail"> & {
  /* 썸네일 이미지 업로드 */
  thumbnail?: File;
};

const BaseUrl = "/board";
const api = apiFetchFactory(`${BaseUrl}`);
const type = BoardType.MEDIA_NEWS;

export const findBoardMediaNewsByAll = async (
  paging: PagingOptions,
  conditions: BoardSearchParams = {}
) => {
  const baseParams = {
    page: paging.page,
    size: paging.size,
    type,
    sort: paging.sort?.trim() ? paging.sort : "publishedAt,desc",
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
    content: BoardMediaNewsResponse[];
  }>(`?${queryString}`);
};

/**
 * 언론보도 게시글 단건조회
 */
export const findOneBoardMediaNews = async (id: number) => {
  return await api.get<BoardMediaNewsResponse>(id);
};

/**
 * 게시판 수정 - 언론보도
 * @param props
 */
export const UpdateBoardMediaNews = async (
  id: number,
  props: BoardMediaNewsSave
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
  })) as ServiceResponse<BoardMediaNewsResponse>;
};

/**
 * 게시판 업로드 - 언론보도
 * @param props
 */
export const CreateBoardMediaNews = async (props: BoardMediaNewsSave) => {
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
  })) as ServiceResponse<BoardMediaNewsResponse>;
};

/**
 * Board DELETE : 일괄 삭제
 */
export const BoardDelete = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
