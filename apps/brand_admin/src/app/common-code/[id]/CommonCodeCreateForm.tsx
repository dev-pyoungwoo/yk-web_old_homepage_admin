"use client";
import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import { DataType, Input, Select } from "@/components/inputs";
import { ToggleSwitch } from "@/components/buttons";
import { UseStatus } from "@/app/api/types";
import {
  CommonCodeCreate,
  CommonCodeResultProps,
  CommonCodeSaveProps,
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

  if (!useStatus) errorMessage = "사용여부가 없습니다.";
  if (!orderNumber) errorMessage = "순번이 없습니다.";
  if (!description) errorMessage = "설명이 없습니다.";
  if (!groupCode) errorMessage = "그룹코드가 없습니다.";
  if (!code) errorMessage = "코드가 없습니다.";
  if (!name) errorMessage = "코드명이 없습니다.";

  if (errorMessage) return errorMessage;
  return true;
};

interface CommonCodeCreateFormProps {
  codeList: CommonCodeResultProps[];
}

/**
 * 공통 코드 Parent(상위코드) 목록
 * @param codeList
 */
const getCodeList = (codeList: CommonCodeResultProps[]) => {
  return codeList.map((code) => ({
    id: code.id,
    text: `${code.name} ${code.parentId ? `(${code.parentId})` : ""}`,
  }));
};

const CommonCodeCreateForm = ({ codeList }: CommonCodeCreateFormProps) => {
  const {
    values: createCommonCodeState,
    handleChange,
    handlePropValueChange,
  } = useForm<CommonCodeSaveProps>({
    code: "",
    name: "",
    orderNumber: 0,
    description: "",
    groupCode: "",
    useStatus: "ENABLED",
  });
  const parentsOptions = [{ id: "", text: "선택" } as DataType].concat(
    getCodeList(codeList)
  );

  return (
    <SaveContainerBox
      initialValues={{} as CommonCodeSaveProps}
      state={createCommonCodeState}
      redirectUrl={"/common-code"}
      title={"코드 추가"}
      validation={validation}
      onSave={async (data) => {
        await CommonCodeCreate(data);
      }}>
      <TextGroup>
        <LabelFieldBox title={"Name"} required={true}>
          <Input
            defaultValue={createCommonCodeState?.name}
            name={"name"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Code"} required={true}>
          <Input
            defaultValue={createCommonCodeState?.code}
            name={"code"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Group Code"} required={true}>
          <Input
            defaultValue={createCommonCodeState?.groupCode}
            name={"groupCode"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Order Number"} required={true}>
          <Input
            defaultValue={createCommonCodeState?.orderNumber}
            name={"orderNumber"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Description"} required={true}>
          <Input
            defaultValue={createCommonCodeState?.description}
            name={"description"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Use Status"} required={true}>
          <ToggleSwitch
            disabled={false}
            isSelected={createCommonCodeState.useStatus}
            onToggle={(value) => {
              handlePropValueChange("useStatus", value as UseStatus);
            }}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"Parent ID"}>
          <Select
            items={parentsOptions}
            name={"parentId"}
            value={createCommonCodeState?.parentId || ""}
            onChange={handleChange}
          />
        </LabelFieldBox>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default CommonCodeCreateForm;
