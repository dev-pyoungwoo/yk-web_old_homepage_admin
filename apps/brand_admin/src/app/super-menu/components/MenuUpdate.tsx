"use client";

import useForm from "@/hooks/useForm";
import {
  createMenu,
  CreateMenu,
  ResponseMenu,
  updateMenu,
  UpdateMenu,
} from "@/app/api/service/menuApi";
import React, { useCallback } from "react";
import {
  transformToUpdateMenu,
  updateValidation,
} from "@/app/super-menu/utils";
import { SaveContainerBox, TextGroup } from "@/components/box";
import { Input } from "@/components/inputs";
import LabelField from "@/components/box/LabelFieldBox";
import { ToggleSwitch } from "@/components/buttons";

type Props = {
  data: ResponseMenu;
};

const MenuUpdate = ({ data }: Props) => {
  const transformedData = transformToUpdateMenu(data);
  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
  } = useForm<UpdateMenu>(transformedData as UpdateMenu);

  const initData = transformedData;

  // validation
  const validation = () => {
    // date 타입 변환
    const errorMessage = updateValidation(searchCode);
    return errorMessage || true;
  };

  // 저장 Handler
  const handleSave = useCallback(
    async (data: UpdateMenu) => {
      await updateMenu(data);
    },
    [initData]
  );

  return (
    <SaveContainerBox
      title={"메뉴 등록 (super) 🐕"}
      initialValues={initData}
      state={searchCode}
      redirectUrl={"/super-menu"}
      validation={validation}
      onSave={handleSave}>
      <TextGroup>
        <div className="flex w-full">
          <div className="w-1/2">
            <LabelField title={"노출 여부"} required={true}>
              <ToggleSwitch
                disabled={false}
                isSelected={searchCode.status}
                onToggle={(data) => {
                  handlePropValueChange("status", data);
                }}
              />
            </LabelField>
          </div>
          <div className="w-1/2">
            <LabelField title={"관리자 메뉴 여부"} required={true}>
              <ToggleSwitch
                disabled={false}
                isSelected={searchCode.isAdmin}
                onToggle={(data) => {
                  handlePropValueChange("isAdmin", data);
                }}
              />
            </LabelField>
          </div>
        </div>
        <LabelField title={"메뉴 이름"} required={true}>
          <Input
            name={"name"}
            defaultValue={searchCode?.name}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"urlSlug"} required={true}>
          <Input
            name={"urlSlug"}
            defaultValue={searchCode?.urlSlug}
            onChange={handleChange}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default MenuUpdate;
