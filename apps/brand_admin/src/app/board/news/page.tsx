"use client";

import NewsSelect from "@/app/board/news/components/NewsSelect";
import React, { useEffect, useState } from "react";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";

export default function Page() {
  const [initCheckboxOptions, setInitCheckboxOptions] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const checkboxData = await CommonCodeFindByGroupCode([
          "USE_STATUS", // 노출 여부
          "BOARD_TYPE_2", // 언론보도 게시판 타입
        ]);

        setInitCheckboxOptions(checkboxData.data || {});
      } catch (error) {
        console.error("데이터 가져오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <LoadingBar
        isLoading={isLoading}
        variant={"wave"}
        size={"lg"}
        color={"success"}
        position={"fixed"}
        backdrop={true}
        text={"데이터를 불러오는 중입니다."}
      />
    );
  }

  return <NewsSelect initOptions={initCheckboxOptions} />;
}
