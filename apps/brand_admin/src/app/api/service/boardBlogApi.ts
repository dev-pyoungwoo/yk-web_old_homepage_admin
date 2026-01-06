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

export type BoardBlogResponse = BoardBase<SelectBoard> & {};

export type BoardBlogSave = Omit<BoardBase<SaveBoard>, "thumbnail"> & {
  /* 썸네일 이미지 업로드 */
  thumbnail?: File;
};

const BaseUrl = "/board";
const api = apiFetchFactory(`${BaseUrl}`);
const type = BoardType.BLOG;

export const findBoardBlogByAll = async (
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
    content: BoardBlogResponse[];
  }>(`?${queryString}`);
};

/**
 * 언론보도 게시글 단건조회
 */
export const findOneBoardBlog = async (id: number) => {
  return await api.get<BoardBlogResponse>(id);
};

/**
 * 게시판 수정 - 언론보도
 * @param props
 */
export const UpdateBoardBlog = async (id: number, props: BoardBlogSave) => {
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
 * 게시판 업로드 - 언론보도
 * @param props
 */
export const CreateBoardBlog = async (props: BoardBlogSave) => {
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

/**
 * Board DELETE : 일괄 삭제
 */
export const BoardDelete = async (ids: number[]) => {
  return (await apiFetch(`${BaseUrl}`, {
    method: "DELETE",
    body: JSON.stringify(ids),
  })) as ServiceResponse<string>;
};
