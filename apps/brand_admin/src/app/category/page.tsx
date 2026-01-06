"use client";

import React, { useEffect, useState } from "react";
import BusinessCategorySelect from "@/app/category/component/BusinessCategorySelect";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import LoadingBar from "@/app/components/search/LoadingBar";

export default function BusinessCategoryPage() {
  const [initCheckboxOptions, setInitCheckboxOptions] = useState({});
  const [businessCategory, setBusinessCategory] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const commonCodeData = await CommonCodeFindByGroupCode([
          "USE_STATUS",
          "BUSINESS_CATEGORY_1",
        ]);

        const checkboxOptions = { USE_STATUS: commonCodeData.data?.USE_STATUS };
        const categoryOptions = {
          BUSINESS_CATEGORY_1: commonCodeData.data?.BUSINESS_CATEGORY_1,
        };

        setInitCheckboxOptions(checkboxOptions || {});
        setBusinessCategory(categoryOptions || {});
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
    ); // 로딩 상태 표시
  }

  return (
    <BusinessCategorySelect
      initOptions={initCheckboxOptions}
      businessCategoryOptions={businessCategory}
    />
  );
}
