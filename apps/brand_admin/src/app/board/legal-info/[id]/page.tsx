"use client";

import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  BoardLegalInfoResponse,
  findOneLegalInfo,
} from "@/app/api/service/boardLegalInfoApi";
import LoadingWrapper from "@/components/common/LoadingWrapper";
import LegalInfoSaveComponent from "@/app/board/legal-info/component/LegalInfoSaveComponent";

export default function LegalInfoPage() {
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [initData, setInitData] = useState<BoardLegalInfoResponse>(
    {} as BoardLegalInfoResponse
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id !== "insert") {
          const searchData = await findOneLegalInfo(Number(id));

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
      <LegalInfoSaveComponent initData={initData} />
    </LoadingWrapper>
  );
}
