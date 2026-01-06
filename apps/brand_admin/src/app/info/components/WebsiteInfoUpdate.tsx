"use client";

import { SaveContainerBox, TextGroup } from "@/components/box";
import React, { useCallback, useEffect, useState } from "react";
import {
  ResponseWebsiteInformation,
  updateWebsiteInfo,
  UpdateWebsiteInformation,
} from "@/app/api/service/websiteinformationApi";
import useForm from "@/hooks/useForm";
import LabelField from "@/components/box/LabelFieldBox";
import { DataType, Input, Radio, TextArea } from "@/components/inputs";
import {
  transformToUpdateWebsiteInformation,
  updateValidation,
} from "@/app/info/utils";
import { CheckData } from "@/constants/enums";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import { getLawyerOptions } from "@/app/api/service/lawyerApi";
import { useMessageStore } from "@/store/MessageStore";
import { ServiceResponse } from "@/app/api/types";
import SearchMultiSelect from "@/components/inputs/SearchMultiSelect";

// 1. 상태 radio Button Options
const checkData = CheckData;

type Props = {
  data: ResponseWebsiteInformation;
};

const WebsiteInfoUpdate = ({ data }: Props) => {
  const { actions } = useMessageStore();
  const [lawyers, setLawyers] = useState<DataType[]>([]);
  const transformedData = transformToUpdateWebsiteInformation(data);

  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
  } = useForm<UpdateWebsiteInformation>(transformedData);

  const initData = transformedData;

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 변호사 데이터 가져오기
        const response = await getLawyerOptions();
        const lawyerOptions = response as unknown as ServiceResponse<
          DataType[]
        >;

        setLawyers(lawyerOptions.data);
      } catch (error) {
        console.log("데이터를 가져오는 중 오류가 발생했습니다:", error);
        actions.alert("데이터를 불러오는데 실패했습니다.");
      }
    };

    fetchData();
  }, [actions]);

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
    const errorMessage = updateValidation(searchCode);
    return errorMessage || true;
  };

  // 저장 Handler
  const handleSave = useCallback(async (data: UpdateWebsiteInformation) => {
    await updateWebsiteInfo(data, data.id as number);
  }, []);

  /* 대표 변호사 변경 handler */
  const handleRepresentativeLawyerChange = (selected: DataType[]) => {
    const selectedLawyer = selected[0];
    // 대표 변호사 UPDATE
    handlePropValueChange(
      "representativeLawyerId",
      selectedLawyer && selectedLawyer.id ? selectedLawyer.id : 0
    );
  };

  /* 광고 책임 변호사 변경 handler */
  const handReadResponsibleLawyerChange = (selected: DataType[]) => {
    const selectedLawyer = selected[0];
    // 대표 변호사 UPDATE
    handlePropValueChange(
      "adResponsibleLawyerId",
      selectedLawyer && selectedLawyer.id ? selectedLawyer.id : 0
    );
  };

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
          <SearchMultiSelect
            items={lawyers}
            placeholder="대표 변호사 선택"
            value={[searchCode.representativeLawyerId ?? 0]}
            onChange={handleRepresentativeLawyerChange}
            max_selectable={1}
          />
          <Input
            type={`hidden`}
            name={"representativeLawyerId"}
            value={searchCode?.representativeLawyerId || 0}
            onChange={handleChange}
            disabled={true}
          />
        </LabelField>
        <LabelField
          title={"광고 책임 변호사"}
          contentsClassName={`flex gap-[1rem] items-center !max-w-[100vh]`}>
          <SearchMultiSelect
            items={lawyers}
            placeholder="대표 변호사 선택"
            value={[searchCode.adResponsibleLawyerId ?? 0]}
            onChange={handReadResponsibleLawyerChange}
            max_selectable={1}
          />
          <Input
            type={`hidden`}
            name={"adResponsibleLawyerId"}
            value={searchCode?.adResponsibleLawyerId || 0}
            onChange={handleChange}
            disabled={true}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default WebsiteInfoUpdate;
