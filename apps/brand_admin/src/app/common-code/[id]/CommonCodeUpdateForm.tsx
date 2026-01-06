"use client";
import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import { DataType, Input, Select } from "@/components/inputs";
import { ToggleSwitch } from "@/components/buttons";
import { UseStatus } from "@/app/api/types";
import {
  CommonCodeResultProps,
  CommonCodeSaveProps,
  CommonCodeUpdate,
} from "@/app/api/service/commonCodeApi";
import useForm from "@/hooks/useForm";

const validation = ({
  code,
  name,
  groupCode,
  description,
  orderNumber,
  useStatus,
}: CommonCodeSaveProps): string | boolean => {
  let errorMessage = undefined;

  if (!code) errorMessage = "코드가 없습니다.";
  if (!name) errorMessage = "코드명이 없습니다.";
  if (!groupCode) errorMessage = "그룹코드가 없습니다.";
  if (!description) errorMessage = "설명이 없습니다.";
  if (!orderNumber) errorMessage = "순번이 없습니다.";
  if (!useStatus) errorMessage = "사용여부가 없습니다.";

  if (errorMessage) return errorMessage;
  return true;
};

interface CommonCodeUpdateFormProps {
  data: CommonCodeResultProps;
  codeList: CommonCodeResultProps[];
}

/**
 * 공통 코드 Parent(상위코드) 목록 ( 자기 자신 제외 )
 * @param codeList
 */
const getCodeList = (codeList: CommonCodeResultProps[], id: number) => {
  return codeList
    .filter((code) => code.id !== id)
    .map((code) => ({
      id: code.id,
      text: `${code.name} (${code.id}) ${code.parentId ? `(${code.parentId})` : ""}`,
    }));
};

const CommonCodeUpdateForm = ({
  data: initData,
  codeList,
}: CommonCodeUpdateFormProps) => {
  const {
    values: searchCommonCode,
    handleChange,
    handlePropValueChange,
  } = useForm<CommonCodeSaveProps>(initData);
  const parents = [{ id: "", text: "선택" } as DataType].concat(
    getCodeList(codeList, initData.id)
  );

  return (
    <SaveContainerBox
      initialValues={initData}
      state={searchCommonCode}
      redirectUrl={"/common-code"}
      title={"코드 수정"}
      validation={validation}
      onSave={async (data) => {
        await CommonCodeUpdate(initData.id, data);
      }}>
      <TextGroup>
        <LabelFieldBox title={"ID"} required={true}>
          <Input
            defaultValue={initData.id}
            name={"id"}
            onChange={handleChange}
            disabled
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Name"} required={true}>
          <Input
            defaultValue={searchCommonCode?.name}
            name={"name"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Code"} required={true}>
          <Input
            defaultValue={searchCommonCode?.code}
            name={"code"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Group Code"} required={true}>
          <Input
            defaultValue={searchCommonCode?.groupCode}
            name={"groupCode"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Order Number"} required={true}>
          <Input
            defaultValue={searchCommonCode?.orderNumber}
            name={"orderNumber"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Description"} required={true}>
          <Input
            defaultValue={searchCommonCode?.description}
            name={"description"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Use Status"} required={true}>
          <ToggleSwitch
            disabled={false}
            isSelected={searchCommonCode.useStatus}
            onToggle={(value) => {
              handlePropValueChange("useStatus", value as UseStatus);
            }}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Parent ID"}>
          <Select
            items={parents}
            name={"parentId"}
            value={searchCommonCode?.parentId || ""}
            onChange={handleChange}
          />
        </LabelFieldBox>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default CommonCodeUpdateForm;
