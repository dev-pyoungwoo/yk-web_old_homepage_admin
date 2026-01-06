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

interface CommonCodeUpdateProps extends CommonCodeSaveProps {
  id: number | string;
  children: CommonCodeResultProps[];
}

const validation = ({ name }: CommonCodeUpdateProps): string | boolean => {
  let errorMessage = undefined;

  if (!name) errorMessage = "중분류가 없습니다.";

  if (errorMessage) return errorMessage;
  return true;
};

interface BusinessCategoryUpdateFormProps {
  redirectUrl: string;
  data: CommonCodeResultProps;
  codeList: CommonCodeResultProps[];
}

/**
 * 공통 코드 Parent(상위코드) 목록 ( 자기 자신 제외 )
 * @param codeList
 * @param id
 */
const getCodeList = (codeList: CommonCodeResultProps[], id: number) => {
  return codeList
    .filter((code) => code.id !== id && !code.parentId)
    .map((code) => ({
      id: code.id,
      text: `${code.name} (${code.id}) ${code.parentId ? `(${code.parentId})` : ""}`,
    }));
};

const BusinessCategoryUpdateForm = ({
  redirectUrl,
  data: initData,
  codeList,
}: BusinessCategoryUpdateFormProps) => {
  const {
    values: searchCommonCode,
    handleChange,
    handlePropValueChange,
  } = useForm<CommonCodeUpdateProps>(initData);
  const parents = [{ id: "", text: "선택" } as DataType].concat(
    getCodeList(codeList, Number(initData.id))
  );

  return (
    <SaveContainerBox
      initialValues={initData}
      state={searchCommonCode}
      redirectUrl={redirectUrl}
      title={"업무분야 수정"}
      validation={validation}
      onSave={async (data) => {
        await CommonCodeUpdate(Number(initData.id), data);
      }}>
      <TextGroup>
        <LabelFieldBox title={"대분류"}>
          <Select
            items={parents}
            name={"parentId"}
            value={searchCommonCode?.parentId || ""}
            disabled={
              !searchCommonCode?.parentId &&
              searchCommonCode.children.length > 0
            }
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"중분류"} required={true}>
          <Input
            defaultValue={searchCommonCode?.name}
            name={"name"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"순번"}>
          <Input
            defaultValue={searchCommonCode?.orderNumber}
            name={"orderNumber"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"키워드"}>
          <Input
            defaultValue={searchCommonCode?.reference01}
            name={"reference01"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"내용"}>
          <Input
            defaultValue={searchCommonCode?.description}
            name={"description"}
            onChange={handleChange}
          />
        </LabelFieldBox>
        <LabelFieldBox title={"사용 여부"}>
          <ToggleSwitch
            disabled={false}
            isSelected={searchCommonCode.useStatus}
            onToggle={(value) => {
              handlePropValueChange("useStatus", value as UseStatus);
            }}
          />
        </LabelFieldBox>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default BusinessCategoryUpdateForm;
