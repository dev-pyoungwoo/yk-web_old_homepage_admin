import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { PagingOptions } from "@/app/api/types";
import { convertDate } from "@/lib";
import { ResponseBranch } from "@/app/api/service/branchApi";

const BaseUrl = "/naver_place";
const api = apiFetchFactory(`${BaseUrl}`);

export type NaverPlaceReviewsResponse = {
  /* seq */
  id: number;

  /* 분사무소 정보 */
  branch: ResponseBranch;

  /* 작성자 */
  writer: string;

  /* 내용 */
  content: string;

  /* 등록일(리뷰 작성일) */
  createdAt: Date;
};

/**
 * 네이버 플레이스 검색 타입
 */
export type NaverPlaceReviewSearchParams = {
  startAt?: Date;
  endAt?: Date;
  branchId?: number;
};

export const loadNaverPlaceReviews = async (
  paging: PagingOptions,
  conditions: NaverPlaceReviewSearchParams = {}
) => {
  const baseParams = {
    page: paging.page,
    size: paging.size,
    sort: paging.sort?.trim() ? paging.sort : "authoredAt,desc",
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
    content: NaverPlaceReviewsResponse[];
  }>(`?${queryString}`);
};
