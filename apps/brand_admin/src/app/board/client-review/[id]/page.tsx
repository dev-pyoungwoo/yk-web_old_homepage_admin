"use client";

import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import LoadingWrapper from "@/components/common/LoadingWrapper";
import ClientReviewSaveComponent from "@/app/board/client-review/components/ClientReviewSaveComponent";
import {
  BoardClientReviewResponse,
  selectBoardClientReview,
} from "@/app/api/service/boardClientReviewApi";

export default function BusinessCasePage() {
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [initData, setInitData] = useState<BoardClientReviewResponse>(
    {} as BoardClientReviewResponse
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id !== "insert") {
          const searchData = await selectBoardClientReview(Number(id));

          setInitData(searchData.data || {});
        }
      } catch (error) {
        console.error("데이터 가져오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <LoadingWrapper isLoading={isLoading}>
      <ClientReviewSaveComponent initData={initData} />
    </LoadingWrapper>
  );
}
