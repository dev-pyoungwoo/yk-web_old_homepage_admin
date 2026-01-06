"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "@/hooks/useSearchParams";
import { AdminGrid, ColumnDef } from "@/components/grid";
import TitleBox from "@/components/box/TitleBox";
import SearchCalendarBox from "@/components/search/SearchCalendarBox";
import { formatDate } from "@/lib";
import {
  loadNaverPlaceReviews,
  NaverPlaceReviewsResponse,
} from "@/app/api/service/naverPlaceApi";
import { CloseableModal } from "@/components/modals/CloseableModal";
import BranchSelectWidget, {
  useBranchSelectWidgetHook,
} from "@/widget/branch-widget/BranchSelectWidget";
import { SearchFieldBox } from "@/components/box";
import { InfoButton, PrimaryButton } from "@/components/buttons";

const DEFAULT_PAGE_SIZE = 50;

const NaverPlaceReviewList = () => {
  const [sortBy, setSortBy] = useState<string>("authoredAt,desc");
  const [selectedReview, setSelectedReview] =
    useState<NaverPlaceReviewsResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const branchWidget = useBranchSelectWidgetHook(undefined);

  const {
    startAt,
    endAt,
    data: reviewList,
    total,
    setStartAt,
    setEndAt,
    executeSearch,
    handlePageChange,
    setBranchId,
  } = useSearchParams<NaverPlaceReviewsResponse>();

  // 페이지 변경 Handler
  const onPageChangeGetApiPageContent = async (page: number, size: number) => {
    // 체크박스에서 선택된 분사무소 정보 추가
    return handlePageChange(loadNaverPlaceReviews, {
      page,
      size,
      sort: sortBy,
    });
  };

  // 검색 (날짜 및 분사무소 조건만)
  const handleSearch = () => {
    // 체크박스에서 선택된 분사무소 정보 추가
    executeSearch(loadNaverPlaceReviews, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  };

  // 리뷰 상세보기
  const handleReviewClick = (review: NaverPlaceReviewsResponse) => {
    setSelectedReview(review);
    setIsModalOpen(true);
  };

  // 모달 닫기
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReview(null);
  };

  useEffect(() => {
    // 컬럼 클릭 이벤트 설정
    columnDefs[3].onCellClicked = (event) => {
      if (event?.data) handleReviewClick(event.data);
    };

    // 초기 데이터 호출
    executeSearch(loadNaverPlaceReviews, null, undefined, {
      page: 0,
      size: DEFAULT_PAGE_SIZE,
      sort: sortBy,
    });
  }, []);

  // 정렬 조건 변경 시 재조회
  useEffect(() => {
    if (!sortBy) return;
    handleSearch();
  }, [sortBy]);

  return (
    <>
      {/* 상단 타이틀 */}
      <TitleBox title="네이버 플레이스 리뷰 관리" />

      <div className="flex flex-col space-y-4">
        {/* 1. 분사무소 select box */}
        <SearchFieldBox title={"분사무소 정보"}>
          <BranchSelectWidget
            {...branchWidget}
            setSelectedBranch={(id) => {
              branchWidget.setSelectedBranch(id);
              setBranchId(id);
            }}
          />
        </SearchFieldBox>
        {/* 2. 작성일자 검색 */}
        <SearchCalendarBox
          label={{ title: "리뷰 작성일" }}
          selectedPeriod={true}
          startAt={startAt}
          endAt={endAt}
          setStartAt={setStartAt}
          setEndAt={setEndAt}
        />
        <div className="flex justify-center space-x-5 pt-5">
          <PrimaryButton title={"검색"} onClick={handleSearch} />
          <InfoButton title={"초기화"} onClick={locationReload} />
        </div>
      </div>

      <AdminGrid<NaverPlaceReviewsResponse>
        rowData={reviewList ?? []}
        pagination={{ total, limit: DEFAULT_PAGE_SIZE, sortItems: orderItems }}
        onPageChange={onPageChangeGetApiPageContent}
        autoSizing={true}
        columnDefs={columnDefs}
        onSortChange={(sortType) => setSortBy(sortType + ",desc")}
        isCsvDownload={false}
      />

      {/* 상세보기 모달 */}
      {selectedReview && (
        <CloseableModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title="네이버 플레이스 리뷰 상세"
          titleStyle="text-heading4 font-semibold text-gray-800"
          width={600}>
          <div className={`text-body3-regular`}>
            <div className="space-y-6">
              {/* 기본 정보 */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  작성자
                </label>
                <p className="text-gray-900 p-2 bg-gray-50 rounded">
                  {selectedReview.writer}
                </p>
              </div>

              {/* 분사무소 정보 */}
              {selectedReview.branch && (
                <div>
                  <label className="block font-medium text-gray-700 mb-2">
                    분사무소
                  </label>
                  <div className="p-3 bg-blue-50 rounded border">
                    <p className="font-medium text-blue-900">
                      {selectedReview.branch.branchName}
                    </p>
                    {selectedReview.branch.address && (
                      <p className="text-blue-700 mt-1">
                        {selectedReview.branch.address.address}{" "}
                        {selectedReview.branch.address.addressDetail}
                      </p>
                    )}
                    {selectedReview.branch.telephoneNumber && (
                      <p className="text-blue-700">
                        전화: {selectedReview.branch.telephoneNumber}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* 작성일 */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  리뷰 작성일
                </label>
                <p className="text-gray-900 p-2 bg-gray-50 rounded">
                  {formatDate(selectedReview.createdAt, false)}
                </p>
              </div>

              {/* 리뷰 내용 */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  리뷰 내용
                </label>
                <div className="p-4 bg-gray-50 rounded border max-h-64 overflow-y-auto">
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {selectedReview.content}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CloseableModal>
      )}
    </>
  );
};

export default NaverPlaceReviewList;

// 컬럼 정의
const columnDefs: ColumnDef<NaverPlaceReviewsResponse>[] = [
  { field: "id", headerName: "ID", width: 80 },
  {
    field: "writer",
    headerName: "작성자",
    width: 150,
  },
  {
    field: "branch.name",
    headerName: "분사무소",
    width: 150,
    valueGetter: (params) => params.data?.branch?.branchName || "-",
  },
  {
    field: "content",
    headerName: "리뷰 내용",
    width: 400,
    cellRenderer: (params: { value: string }) => {
      const content = params.value || "";
      return content.length > 50 ? content.substring(0, 50) + "..." : content;
    },
    cellClass: "link cursor-pointer hover:text-blue-600",
  },
  {
    field: "createdAt",
    headerName: "리뷰 작성일",
    width: 150,
    valueFormatter: (params) => {
      return formatDate(params.value, false);
    },
  },
];

// 정렬 옵션
export const orderItems = [
  { id: "authoredAt", text: "리뷰 작성일" },
  { id: "writer", text: "작성자" },
];

// 페이지 새로고침
const locationReload = () => {
  if (location) location.reload();
};
