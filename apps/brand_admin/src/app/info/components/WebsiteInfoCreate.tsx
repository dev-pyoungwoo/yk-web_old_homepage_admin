"use client";

import { SaveContainerBox, TextGroup } from "@/components/box";
import React, { useCallback } from "react";
import {
  createWebsiteInfo,
  CreateWebsiteInformation,
  defaultWebsiteInfo,
} from "@/app/api/service/websiteinformationApi";
import useForm from "@/hooks/useForm";
import LabelField from "@/components/box/LabelFieldBox";
import { Input, Radio, TextArea } from "@/components/inputs";
import { createValidation } from "@/app/info/utils";
import { CheckData } from "@/constants/enums";
import PrimaryButton from "@/components/buttons/PrimaryButton";

// 1. 상태 radio Button Options
const checkData = CheckData;

const WebsiteInfoCreate = () => {
  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
  } = useForm<CreateWebsiteInformation>(
    defaultWebsiteInfo as CreateWebsiteInformation
  );

  const initData = defaultWebsiteInfo;

  // 노출 여부 Radio Button Handler
  const statusChangeHandler = (id: string | number | null) => {
    if (id === null) return false;
    if (id) {
      handlePropValueChange("status", id);
    }
  };

  // validation
  const validation = () => {
    // date 타입 변환
    const errorMessage = createValidation(searchCode);
    return errorMessage || true;
  };

  // 저장 Handler
  const handleSave = useCallback(
    async (data: CreateWebsiteInformation) => {
      await createWebsiteInfo(data);
    },
    [initData]
  );

  return (
    <SaveContainerBox
      title={"사이트 정보 등록"}
      initialValues={initData}
      state={searchCode}
      redirectUrl={"/info"}
      validation={validation}
      onSave={handleSave}>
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
        <LabelField title={"홈페이지 제목"} required={true}>
          <Input
            name={"title"}
            defaultValue={searchCode?.title}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"홈페이지 설명"}>
          <Input
            name={"description"}
            defaultValue={searchCode?.description}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"전화번호(대표번호)"} required={true}>
          <Input
            name={"mainPhone"}
            defaultValue={searchCode?.mainPhone}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"카카오톡 주소"}>
          <Input
            name={"kakaoUrl"}
            defaultValue={searchCode?.kakaoUrl}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"이메일"} required={true}>
          <Input
            name={"email"}
            defaultValue={searchCode?.email}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField title={"이용약관"}>
          <TextArea
            name={"termsOfService"}
            defaultValue={searchCode?.termsOfService}
            onChange={handleChange}
            rows={3}
          />
        </LabelField>
        <LabelField title={"개인정보처리방침"}>
          <TextArea
            name={"privacyPolicy"}
            defaultValue={searchCode?.privacyPolicy}
            onChange={handleChange}
            rows={3}
          />
        </LabelField>
        <LabelField title={"면책공고"}>
          <TextArea
            name={"legalDisclaimer"}
            defaultValue={searchCode?.legalDisclaimer}
            onChange={handleChange}
            rows={3}
          />
        </LabelField>
        <LabelField title={"이메일무단수집거부"}>
          <TextArea
            name={"emailNoCollectionAgreement"}
            defaultValue={searchCode?.emailNoCollectionAgreement}
            onChange={handleChange}
            rows={3}
          />
        </LabelField>
        <LabelField
          title={"대표 변호사"}
          contentsClassName={`flex gap-[1rem] items-center max-w-[50vh]`}>
          <Input
            type={`text`}
            name={"representativeLawyerName"}
            value={searchCode?.representativeLawyerName || ""}
            placeholder={"변호사를 선택해 주세요"}
            onChange={handleChange}
            disabled={true}
          />
          <Input
            type={`hidden`}
            name={"representativeLawyerId"}
            value={searchCode?.representativeLawyerId || 0}
            onChange={handleChange}
            disabled={true}
          />
          <PrimaryButton
            title={`변호사 검색`}
            onClick={(event) => console.log("gg")}
          />
        </LabelField>
        <LabelField
          title={"광고 책임 변호사"}
          contentsClassName={`flex gap-[1rem] items-center max-w-[50vh]`}>
          <Input
            type={`text`}
            name={"adResponsibleLawyerName"}
            value={searchCode?.adResponsibleLawyerName || ""}
            placeholder={"변호사를 선택해 주세요"}
            onChange={handleChange}
            disabled={true}
          />
          <Input
            type={`hidden`}
            name={"adResponsibleLawyerId"}
            value={searchCode?.adResponsibleLawyerId || 0}
            onChange={handleChange}
            disabled={true}
          />
          <PrimaryButton
            title={`변호사 검색`}
            onClick={(event) => console.log("gg")}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default WebsiteInfoCreate;
