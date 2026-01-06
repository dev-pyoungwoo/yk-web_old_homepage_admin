"use client";

import React, { ChangeEvent, useEffect, useState } from "react";
import { DataType, Select } from "@/components/inputs";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import { convertRecordToDataType } from "@/app/board/utils/util";

type CommonCodeSingleSelectProps = {
  groupCode: string;
  onChange?: (value: number) => void;
  value?: number;
};

const CommonCodeSingleSelect = ({
  groupCode,
  onChange,
  value,
}: CommonCodeSingleSelectProps) => {
  const [initOptions, setInitOptions] = useState<DataType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(Number(e.target.value));
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const commonCode = await CommonCodeFindByGroupCode([groupCode]);

      const commonCodeOptions = convertRecordToDataType({
        [groupCode]: commonCode?.data?.[groupCode] ?? [],
      });

      const defaultOption = [{ id: "", text: "선택" }, ...commonCodeOptions];

      setInitOptions(defaultOption);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  if (isLoading) {
    return <div>로딩 중...</div>; // 또는 적절한 로딩 컴포넌트
  }

  return (
    <Select items={initOptions ?? []} value={value} onChange={handleChange} />
  );
};

export default CommonCodeSingleSelect;
