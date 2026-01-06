"use client";

// 1. 상태 radio Button Options
import { CheckData } from "@/constants/enums";
import useForm from "@/hooks/useForm";
import {
  createBranch,
  CreateBranch,
  defaultBranchInfo,
} from "@/app/api/service/branchApi";
import { createValidation } from "@/app/branch/utils";
import React, { useCallback, useRef, useState } from "react";
import { SaveContainerBox, TextGroup } from "@/components/box";
import { DataType, Input, Radio, Select } from "@/components/inputs";
import LabelField from "@/components/box/LabelFieldBox";
import { KaKaoAddressProps } from "@/components/address/KakaoAddressButton";
import AddressButton from "@/components/address/AddressButton";
import ImageUploaderBox from "@/components/box/ImageUploaderBox";
import { StaticImageData } from "next/image";
import MultiFileUploaderBox from "@/components/box/MultiFileUploaderBox";

const checkData = CheckData;

type Props = {
  region: DataType[] | undefined;
};

const BranchCreate = ({ region }: Props) => {
  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
  } = useForm<CreateBranch>(defaultBranchInfo as CreateBranch);
  const [imageSrc, setImageSrc] = useState<string | StaticImageData>(""); // 이미지
  const initData = defaultBranchInfo;

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 노출 여부 Radio Button Handler
  const statusChangeHandler = (id: string | number | null) => {
    if (id === null) return false;
    if (id) {
      handlePropValueChange("status", id);
    }
  };

  // 주소 찾기 Handler
  const kakaoAddressChangeHandler = (data: KaKaoAddressProps) => {
    handlePropValueChange("address", {
      zipcode: data.zonecode,
      address: data.address,
      addressDetail: "",
    });
  };

  // 지역 변경 Handler
  const regionChangeHandler = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const updateData = e.target.value;
    handlePropValueChange("regionCode", updateData);
  };

  // 상세 주소 입력 Handler
  const addressDetailChangeHandler = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    handlePropValueChange("address", {
      ...searchCode.address,
      addressDetail: e.target.value,
    });
  };

  // 이미지 Handler
  const handleFileChange = (file: File, imagSrc: string) => {
    handlePropValueChange("mapImg", file);
    setImageSrc(imagSrc);
  };

  // 소개 이미지 Handler
  const handleIntroFileChange = (data: File[]) => {
    handlePropValueChange("introImg", data);
  };

  // validation
  const validation = () => {
    // date 타입 변환
    const errorMessage = createValidation(searchCode);
    return errorMessage || true;
  };

  // 저장 Handler
  const handleSave = useCallback(
    async (data: CreateBranch) => {
      await createBranch(data);
    },
    [initData]
  );

  return (
    <SaveContainerBox
      title={"분사무소 등록"}
      initialValues={initData}
      state={searchCode}
      validation={validation}
      onSave={handleSave}
      redirectUrl={"/branch"}>
      <TextGroup>
        <LabelField title={"노출 여부"} required={true}>
          <Radio
            items={checkData}
            name={"status"}
            value={searchCode.status}
            onChange={statusChangeHandler}
            icon={undefined}
          />
        </LabelField>
        <LabelField title={"지역"} required={true}>
          <Select
            items={region ?? []}
            defaultValue={searchCode?.regionCode}
            name={"centerType"}
            className={`w-[50vh]`}
            onChange={regionChangeHandler}
          />
        </LabelField>
        <LabelField title={"분사무소명"} required={true}>
          <Input
            name={"branchName"}
            defaultValue={searchCode?.branchName}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField
          title={"순서"}
          contentsClassName={`flex gap-[1rem] items-center max-w-[50vh]`}>
          <Input
            type={`number`}
            min="1"
            name={"orderNumber"}
            value={searchCode?.orderNumber || ""}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"연락처"} required={true}>
          <Input
            name={"telephoneNumber"}
            defaultValue={searchCode?.telephoneNumber}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"분사무소 지역"}>
          <div className="flex flex-col gap-[1rem]">
            <div className="flex gap-[1rem]">
              <Input
                className={`w-[30vh] flex-none`}
                name={"address.zipcode"}
                defaultValue={searchCode?.address?.zipcode}
                disabled={true}
                onChange={handleChange}
              />
              <AddressButton onChange={kakaoAddressChangeHandler} />
            </div>
            <Input
              name={"address.address"}
              defaultValue={searchCode?.address?.address}
              disabled={true}
              onChange={handleChange}
            />
            <Input
              name={"address.addressDetail"}
              defaultValue={searchCode?.address?.addressDetail}
              onChange={addressDetailChangeHandler}
            />
          </div>
        </LabelField>
        <LabelField
          title={"오시는 길(약도) 이미지"}
          contentsClassName={`flex gap-[1rem] items-center`}
          isError={false}>
          <ImageUploaderBox
            imageSrc={imageSrc as string} // 이미지 소스 상태 전달
            fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} // ref 전달
            onImageChange={handleFileChange}
          />
        </LabelField>
        <LabelField
          title={"분사무소 소개 이미지"}
          contentsClassName={`flex gap-[1rem] items-center`}
          isError={false}>
          <MultiFileUploaderBox
            onFilesChange={handleIntroFileChange}
            maxFileCount={6}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default BranchCreate;
