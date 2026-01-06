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

const validation = ({ name }: CommonCodeSaveProps): string | boolean => {
  let errorMessage = undefined;

  if (!name) errorMessage = "중분류가 없습니다.";

  if (errorMessage) return errorMessage;
  return true;
};

interface BusinessCategoryCreateFormProps {
  redirectUrl: string;
  codeList: CommonCodeResultProps[];
}

/**
 * 공통 코드 Parent(상위코드) 목록
 * @param codeList
 */
const getCodeList = (codeList: CommonCodeResultProps[]) => {
  return codeList
    .filter((code) => !code.parentId)
    .map((code) => ({
      id: code.id,
      text: `${code.name} (${code.id})`,
    }));
};

const BusinessCategoryCreateForm = ({
  redirectUrl,
  codeList,
}: BusinessCategoryCreateFormProps) => {
  const {
    values: createCommonCodeState,
    handleChange,
    handlePropValueChange,
  } = useForm<CommonCodeSaveProps>({
    code: "BUSINESS_CATEGORY",
    name: "",
    orderNumber: 0,
    description: "",
    groupCode: "BUSINESS_CATEGORY",
    useStatus: "ENABLED",
    reference01: "",
  });
  const parentsOptions = [{ id: "", text: "선택" } as DataType].concat(
    getCodeList(codeList)
  );

  return (
    <SaveContainerBox
      initialValues={{} as CommonCodeSaveProps}
      state={createCommonCodeState}
      redirectUrl={redirectUrl}
      title={"업무분야 등록"}
      validation={validation}
      onSave={async (data) => {
        await CommonCodeCreate(data);
      }}>
      <TextGroup>
        <LabelFieldBox title={"대분류"}>
          <Select
            items={parentsOptions}
            name={"parentId"}
            value={createCommonCodeState?.parentId || ""}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"중분류"} required={true}>
          <Input
            defaultValue={createCommonCodeState?.name}
            name={"name"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"순번"}>
          <Input
            defaultValue={createCommonCodeState?.orderNumber}
            name={"orderNumber"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"키워드"}>
          <Input
            defaultValue={createCommonCodeState?.reference01}
            name={"reference01"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"내용"}>
          <Input
            defaultValue={createCommonCodeState?.description}
            name={"description"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"사용 여부"}>
          <ToggleSwitch
            disabled={false}
            isSelected={createCommonCodeState.useStatus}
            onToggle={(value) => {
              handlePropValueChange("useStatus", value as UseStatus);
            }}
          />
        </LabelFieldBox>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default BusinessCategoryCreateForm;
