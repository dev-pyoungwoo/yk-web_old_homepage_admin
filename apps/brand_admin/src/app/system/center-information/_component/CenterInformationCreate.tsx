"use client";

import { CheckData } from "@/constants/enums";
import useForm from "@/hooks/useForm";
import {
  CenterInformationInsert,
  CenterInformationInsertDTO,
} from "@/app/api/service/centerInformationApi";
import { createValidation, defaultCenterInfo } from "./utils";
import React, { useCallback, useRef, useState } from "react";
import { SaveContainerBox, TextGroup } from "@/components/box";
import { DataType, Input, Radio, Select } from "@/components/inputs";
import LabelField from "@/components/box/LabelFieldBox";
import ImageUploaderBox from "@/components/box/ImageUploaderBox";
import { StaticImageData } from "next/image";

const checkData = CheckData;

type Props = {
  businessCategoryOptions: DataType[] | undefined;
};

const CenterInformationCreate = ({ businessCategoryOptions }: Props) => {
  const {
    values: formData,
    handleChange,
    handlePropValueChange,
  } = useForm<CenterInformationInsertDTO>(
    defaultCenterInfo as CenterInformationInsertDTO
  );
  const [imageSrc, setImageSrc] = useState<string | StaticImageData>("");
  const [ciImgFile, setCiImgFile] = useState<File | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 노출 여부 Radio Button Handler
  const statusChangeHandler = (id: string | number | null) => {
    if (id === null) return false;
    if (id) {
      handlePropValueChange("status", id);
    }
  };

  // 업무분야 변경 Handler
  const businessCategoryChangeHandler = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const value = e.target.value;
    handlePropValueChange(
      "businessCategoryId",
      value ? Number(value) : undefined
    );
  };

  // CI 이미지 Handler
  const handleFileChange = (file: File, imagSrc: string) => {
    setCiImgFile(file);
    setImageSrc(imagSrc);
  };

  // validation
  const validation = () => {
    const errorMessage = createValidation(formData);
    return errorMessage || true;
  };

  // 저장 Handler
  const handleSave = useCallback(
    async (data: CenterInformationInsertDTO) => {
      await CenterInformationInsert(data, ciImgFile);
    },
    [ciImgFile]
  );

  return (
    <SaveContainerBox
      title={"센터 정보 등록"}
      initialValues={defaultCenterInfo}
      state={formData}
      validation={validation}
      onSave={handleSave}
      redirectUrl={"/system/center-information"}>
      <TextGroup>
        <LabelField title={"사용 여부"} required={true}>
          <Radio
            items={checkData}
            name={"status"}
            value={formData.status}
            onChange={statusChangeHandler}
            icon={undefined}
          />
        </LabelField>

        <LabelField title={"센터명"} required={true}>
          <Input
            name={"centerName"}
            defaultValue={formData?.centerName}
            onChange={handleChange}
            placeholder="센터명을 입력해주세요"
          />
        </LabelField>

        <LabelField title={"센터 설명"}>
          <Input
            name={"description"}
            defaultValue={formData?.description}
            onChange={handleChange}
            placeholder="센터 설명을 입력해주세요 (최대 500자)"
            maxLength={500}
          />
        </LabelField>

        <LabelField title={"도메인 URL"}>
          <Input
            name={"domainLink"}
            defaultValue={formData?.domainLink}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </LabelField>

        <LabelField title={"업무분야"}>
          <Select
            items={businessCategoryOptions ?? []}
            defaultValue={formData?.businessCategoryId}
            name={"businessCategoryId"}
            className={`w-[50vh]`}
            onChange={businessCategoryChangeHandler}
          />
        </LabelField>

        <LabelField
          title={"노출 순서"}
          contentsClassName={`flex gap-[1rem] items-center max-w-[50vh]`}>
          <Input
            type={`number`}
            min="0"
            name={"orderNumber"}
            value={formData?.orderNumber || ""}
            onChange={handleChange}
            placeholder="0"
          />
        </LabelField>

        <LabelField
          title={"센터 CI 이미지"}
          contentsClassName={`flex gap-[1rem] items-center`}
          isError={false}>
          <ImageUploaderBox
            imageSrc={imageSrc as string}
            fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
            onImageChange={handleFileChange}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default CenterInformationCreate;
