"use client";

import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  BoardBusinessResponse,
  selectBoardBusinessCase,
} from "@/app/api/service/businessCaseApi";
import BusinessCaseSaveComponent from "@/app/board/business-case/components/BusinessCaseSaveComponent";
import LoadingWrapper from "@/components/common/LoadingWrapper";

export default function BusinessCasePage() {
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [initData, setInitData] = useState<BoardBusinessResponse>(
    {} as BoardBusinessResponse
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id !== "insert") {
          const searchData = await selectBoardBusinessCase(Number(id));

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
      <BusinessCaseSaveComponent initData={initData} />
    </LoadingWrapper>
  );
}
