"use client";

import React, { useEffect, useState } from "react";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import BusinessCaseSelect from "@/app/board/business-case/components/BusinessCaseSelect";
import LoadingWrapper from "@/components/common/LoadingWrapper"; // 로딩 컴포넌트가 있다고 가정

export default function BusinessCasePage() {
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

  return (
    <LoadingWrapper isLoading={isLoading}>
      <BusinessCaseSelect
        initOptions={initCheckboxOptions}
        businessCategoryOptions={businessCategory}
      />
    </LoadingWrapper>
  );
}
