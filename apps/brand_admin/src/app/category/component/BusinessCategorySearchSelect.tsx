"use client";

import SearchFieldBox from "@/components/box/SearchFieldBox";
import { DataType, LabelProps } from "@/components/inputs/types";
import React, { useState } from "react";
import { Select } from "@/components/inputs";

type Props = {
  label: LabelProps;
  onChange?: (depth1: string, depth2: string) => void;
  initOptions: DataType[];
};

function getDepthOptions(initOptions: DataType[]) {
  // 선택하세요 옵션을 맨 앞에 추가
  return [{ id: "", text: "선택하세요" }, ...initOptions];
}

const BusinessCategorySearchSelect = ({
  label,
  onChange,
  initOptions,
}: Props) => {
  const [depth1, setDepth1] = useState("");
  const [depth2, setDepth2] = useState("");
  const [depth2Options, setDepth2Options] = useState<DataType[]>([]);

  const handleDepth1Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDepth1 = e.target.value;
    const newDepth1AsNumber = Number(newDepth1);
    const selectedDepth1 = initOptions.find((d) => {
      return (
        d.id === newDepth1 ||
        d.id === newDepth1AsNumber ||
        String(d.id) === newDepth1
      );
    });

    setDepth2Options((selectedDepth1?.children as DataType[]) || []);
    setDepth1(newDepth1);
    setDepth2("");
    onChange?.(newDepth1, "");
  };

  const handleDepth2Change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDepth2 = e.target.value;
    setDepth2(newDepth2);
    onChange?.(depth1, newDepth2);
  };

  // Select 컴포넌트에 전달할 옵션들 준비
  const depth1WithDefault = getDepthOptions(initOptions);
  const depth2WithDefault = getDepthOptions(depth2Options);

  return (
    <SearchFieldBox {...label}>
      <div className="flex gap-[1rem]">
        <div>
          <Select
            items={depth1WithDefault}
            name="depth1"
            value={depth1}
            onChange={handleDepth1Change}
            className="w-[30rem]"
          />
        </div>

        <div>
          <Select
            items={depth2WithDefault}
            name="depth2"
            value={depth2}
            onChange={handleDepth2Change}
            className="w-[30rem]"
          />
        </div>
      </div>
    </SearchFieldBox>
  );
};

export default BusinessCategorySearchSelect;
