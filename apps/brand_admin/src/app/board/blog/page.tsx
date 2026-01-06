"use client";

import React, { useEffect, useState } from "react";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";
import BlogSelect from "@/app/board/blog/components/BlogSelect";

export default function Page() {
  const [initCheckboxOptions, setInitCheckboxOptions] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const checkboxData = await CommonCodeFindByGroupCode([
          "USE_STATUS", // 노출 여부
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

  return <BlogSelect initOptions={initCheckboxOptions} />;
}
