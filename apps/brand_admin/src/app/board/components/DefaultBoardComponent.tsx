"use client";

import {
  createBoardSchema,
  DefaultCreateBoardSchemaType,
  DefaultUpdateBoardSchemaType,
  IdSchema,
  ProcessStepSchemaType,
} from "@/app/api/service/board/type";
import { LabelFieldBox, TextGroup } from "@/components/box";
import { PrimaryButton, ToggleSwitch } from "@/components/buttons";
import { Radio, Select, TextArea } from "@/components/inputs";
import MultiInputBox from "@/components/inputs/MultiInputBox";
import { Input } from "@/components/ui/input";
import BusinessCategoryMultiSelectV2Widget, {
  useBusinessCategoryMultiSelectV2WidgetHook,
} from "@/widget/business-category-widget/BusinessCategoryMultiSelectV2Widget";
import CenterSelectWidget, {
  useCenterSelectWidgetHook,
} from "@/widget/center-widget/CenterSelectWidget";
import * as React from "react";
import { useCallback, useRef, useState } from "react";
import MultiSelectV2 from "@/components/inputs/MultiSelectV2";
import { MultiSelectItem } from "@/app/lawyer/types";
import CommonCodeSingleSelect from "@/widget/commonCode-single-select/CommonCodeSingleSelect";
import { UseStatus } from "@/app/api/types";
import { TreeSelect } from "@/components/TreeSelect";
import { TreeItem } from "@/components/TreeSelect/types";
import ImageUploaderBox, {
  getDisplayImageUrl,
} from "@/components/box/ImageUploaderBox";
import LawyerMultiSelectWidget, {
  useLawyerMultiSelectWidgetHook,
} from "@/widget/lawyer-widget/LawyerMultiSelectWidget";
import { CheckData } from "@/constants/enums";
import { BoardType } from "@/app/api/apiEnums";
import { useBoardFields } from "@/app/board/constants";
import TiptapEditor from "@/components/editor/TiptapEditor";

const PROCESS_STEP: Record<ProcessStepSchemaType, string> = {
  WAITING: "예정",
  IN_PROGRESS: "진행중",
  COMPLETED: "종료",
} as const;

const PROCESS_STEP_OPTIONS = Object.entries(PROCESS_STEP).map(
  ([key, value]) => ({
    id: key,
    text: value,
  })
);

// 1. 상태 radio Button Options
const checkData = CheckData;

export const useDefaultBoardComponentHook = (
  initialData?: DefaultCreateBoardSchemaType | DefaultUpdateBoardSchemaType,
  boardType?: BoardType
) => {
  const { getFieldConfig } = useBoardFields(boardType ?? BoardType.QA);

  const centerWidget = useCenterSelectWidgetHook(
    initialData?.centerSeq || undefined,
    getFieldConfig("centerSeq").visible
  );

  const businessCategoryWidget = useBusinessCategoryMultiSelectV2WidgetHook(
    initialData?.businessCategoryIds || [],
    getFieldConfig("businessCategoryIds").visible
  );
  const lawyerWidget = useLawyerMultiSelectWidgetHook(
    initialData?.lawyerIds || [],
    getFieldConfig("lawyerIds").visible
  );
  const [status, setStatus] = useState(initialData?.status || "ENABLED");
  const [pinned, setPinned] = useState(initialData?.pinned || false);
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [hashTags, setHashTags] = useState<string[]>(
    initialData?.hashTags || []
  );
  const [metaDescription, setMetaDescription] = useState(
    initialData?.metaDescription || ""
  );
  const [metaKeywords, setMetaKeywords] = useState(
    initialData?.metaKeywords || ""
  );
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle || "");
  const [subTitle, setSubTitle] = useState(initialData?.subTitle || "");
  const [subType, setSubType] = useState(initialData?.subType || 0);
  const [branchInformationSeq, setBranchInformationSeq] = useState(
    initialData?.branchInformationSeq || 0
  );
  const [businessCategoryId, setBusinessCategoryId] = useState<number>(
    initialData?.businessCategoryId || 0
  );
  const [result, setResult] = useState(initialData?.result || "");
  const [processStep, setProcessStep] = useState<
    "" | "WAITING" | "IN_PROGRESS" | "COMPLETED"
  >(initialData?.processStep || "WAITING");
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail || {});
  const [content, setContent] = useState(initialData?.content || "");

  const onInputChange = useCallback(
    (updateDispatch: (value: string) => void) => {
      return (e: React.ChangeEvent<HTMLInputElement>) => {
        updateDispatch(e.target.value);
      };
    },
    []
  );

  const onTextAreaChange = useCallback(
    (updateDispatch: (value: string) => void) => {
      return (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        updateDispatch(e.target.value);
      };
    },
    []
  );

  const onToggleChange = useCallback(
    (isSelected: boolean | string | UseStatus) => {
      if (typeof isSelected === "boolean") {
        setPinned(isSelected);
      }

      if (isSelected === "ENABLED" || isSelected === "DISABLED") {
        setStatus(isSelected);
      }
    },
    []
  );

  const getResult = () => {
    return {
      title,
      description,
      hashTags,
      businessCategoryIds: businessCategoryWidget.getValues(),
      lawyerIds: lawyerWidget.values,
      businessCategoryId,
      centerSeq: centerWidget.selectedCenter,
      pinned,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || description,
      metaKeywords: metaKeywords || hashTags.join(","),
      subTitle,
      subType,
      result,
      status,
      thumbnail: thumbnail,
      processStep,
      content,
    };
  };

  return {
    centerWidget,
    businessCategoryWidget,
    lawyerWidget,
    pinned: {
      isSelected: pinned,
      onToggle: onToggleChange,
    },
    status: { isSelected: status, onToggle: onToggleChange },
    title: {
      value: title,
      onChange: onInputChange(setTitle),
    },
    description: {
      value: description,
      onChange: onTextAreaChange(setDescription),
    },
    content: {
      value: content,
      setContent,
    },
    hashTags: { items: hashTags, onItemsChange: setHashTags },
    metaDescription: {
      value: metaDescription,
      onChange: onInputChange(setMetaDescription),
    },
    metaKeywords: {
      value: metaKeywords,
      onChange: onInputChange(setMetaKeywords),
    },
    businessCategoryId: {
      value: businessCategoryId,
      onChange: setBusinessCategoryId,
    },
    metaTitle: { value: metaTitle, onChange: onInputChange(setMetaTitle) },
    subTitle: {
      value: subTitle,
      onChange: onInputChange(setSubTitle),
    },
    subType: { value: subType, setSubType },
    result: { value: result, onChange: onInputChange(setResult) },
    branchInformationSeq: {
      value: branchInformationSeq,
      setBranchInformationSeq,
    },
    thumbnail: {
      value: thumbnail,
      setThumbnail,
    },
    processStep: {
      value: processStep,
      onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
        setProcessStep(
          e.target.value as "" | "WAITING" | "IN_PROGRESS" | "COMPLETED"
        );
      },
      items: PROCESS_STEP_OPTIONS,
    },
    getFieldConfig,
    createValidate: (type: BoardType) => {
      const generatedSchema = createBoardSchema(type);
      const result = generatedSchema.safeParse(getResult());

      if (!result.success) {
        throw new Error(result.error.message);
      }

      return result.data;
    },
    updateValidate: (id: number, type: BoardType) => {
      const generatedSchema = createBoardSchema(type);

      const result = generatedSchema.safeParse(getResult());
      const idResult = IdSchema.safeParse(id);

      if (!result.success || !idResult.success) {
        const msg = [
          !result.success ? result.error.message : "",
          !idResult.success ? idResult.error.message : "",
        ]
          .filter(Boolean)
          .join("\n");
        throw new Error(msg);
      }

      return result.data;
    },
  };
};

const DefaultBoardComponent = ({
  centerWidget,
  businessCategoryWidget,
  lawyerWidget,
  pinned,
  status,
  title,
  content,
  result,
  description,
  hashTags,
  subType,
  thumbnail,
  businessCategoryId,
  metaDescription,
  metaKeywords,
  metaTitle,
  subTitle,
  // processStep,
  getFieldConfig,
}: ReturnType<typeof useDefaultBoardComponentHook>) => {
  const childrenOptions = businessCategoryWidget.businessCategories
    .filter((data) => data?.useStatus === "ENABLED")
    .flatMap((a) => [a, ...(a?.children || [])]) as MultiSelectItem[];

  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <TextGroup>
      {getFieldConfig("status").visible && (
        <LabelFieldBox
          title={getFieldConfig("status").label ?? "공개 여부"}
          required={getFieldConfig("status").required}>
          <Radio
            items={checkData}
            name={"status"}
            value={status.isSelected}
            onChange={(value) => {
              if (value === "ENABLED" || value === "DISABLED") {
                status.onToggle(value);
              }
            }}
            icon={undefined}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("pinned").visible && (
        <LabelFieldBox
          title={getFieldConfig("pinned").label ?? "상단 고정 여부"}
          required={getFieldConfig("pinned").required}>
          <ToggleSwitch disabled={false} {...pinned} />
        </LabelFieldBox>
      )}

      {getFieldConfig("centerSeq").visible && (
        <LabelFieldBox
          title={getFieldConfig("centerSeq").label ?? "노출 사이트"}
          required={getFieldConfig("centerSeq").required}>
          <CenterSelectWidget {...centerWidget} />
        </LabelFieldBox>
      )}

      {getFieldConfig("title").visible && (
        <LabelFieldBox
          title={getFieldConfig("title").label ?? "게시판 제목"}
          required={getFieldConfig("title").required}>
          <Input
            type="text"
            placeholder={getFieldConfig("title").label ?? "게시판 제목"}
            className="w-full"
            {...title}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("description").visible && (
        <LabelFieldBox
          title={getFieldConfig("description").label ?? "게시판 설명"}
          required={getFieldConfig("description").required}>
          <TextArea
            placeholder={getFieldConfig("description").label ?? "게시판 설명"}
            className="w-full"
            {...description}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("hashTags").visible && (
        <LabelFieldBox
          title={getFieldConfig("hashTags").label ?? "해시태그 등록"}
          required={getFieldConfig("hashTags").required}>
          <MultiInputBox {...hashTags} />
        </LabelFieldBox>
      )}

      {getFieldConfig("businessCategoryId").visible && (
        <LabelFieldBox
          title={getFieldConfig("businessCategoryId").label ?? "업무분야"}
          required={getFieldConfig("businessCategoryId").required}>
          <TreeSelect
            items={
              businessCategoryWidget.businessCategories as unknown as TreeItem[]
            }
            name={"businessCategory"}
            multiple={false}
            placeholder={"업무분야를 선택해 주세요"}
            defaultValue={[businessCategoryId.value]}
            onChange={(data) => businessCategoryId.onChange(data[0])}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("businessCategoryIds").visible && (
        <LabelFieldBox
          title={getFieldConfig("businessCategoryIds").label ?? "연관 업무분야"}
          required={getFieldConfig("businessCategoryIds").required}>
          <div className="flex flex-col gap-[1rem] relative">
            <BusinessCategoryMultiSelectV2Widget {...businessCategoryWidget} />
            <PrimaryButton
              className="w-[20rem]"
              title="연관 업무분야 선택"
              onClick={() => {
                businessCategoryWidget.setOpen(true);
              }}
            />
            {businessCategoryWidget.selectedValues
              .entries()
              .map(([parentId, item]) => {
                return (
                  <div key={parentId} className={`grid grid-cols-2 gap-[1rem]`}>
                    <Select
                      items={businessCategoryWidget.businessCategories}
                      value={parentId}
                      textKey={"name"}
                      disabled={true}
                    />
                    <MultiSelectV2
                      items={childrenOptions}
                      values={item.map((i) => i.id)}
                      textKey={"name"}
                      disabled={true}
                    />
                  </div>
                );
              })
              .toArray()}
          </div>
        </LabelFieldBox>
      )}

      {getFieldConfig("lawyerIds").visible && (
        <LabelFieldBox
          title={getFieldConfig("lawyerIds").label ?? "담당 변호사"}
          required={getFieldConfig("lawyerIds").required}>
          <LawyerMultiSelectWidget {...lawyerWidget} />
        </LabelFieldBox>
      )}

      {getFieldConfig("metaTitle").visible &&
        getFieldConfig("metaDescription").visible &&
        getFieldConfig("metaKeywords").visible && (
          <LabelFieldBox
            title="메타 정보"
            contentsClassName="flex flex-col gap-[1rem]">
            <Input
              type="text"
              placeholder="메타 제목"
              className="w-full"
              {...metaTitle}
            />
            <Input
              type="text"
              placeholder="메타 설명"
              className="w-full"
              {...metaDescription}
            />
            <Input
              type="text"
              placeholder="메타 키워드"
              className="w-full"
              {...metaKeywords}
            />
          </LabelFieldBox>
        )}

      {getFieldConfig("result").visible && (
        <LabelFieldBox
          title={getFieldConfig("result").label ?? "결과"}
          required={getFieldConfig("result").required}>
          <Input
            type="text"
            placeholder="결과"
            className="w-full"
            {...result}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("subTitle").visible && (
        <LabelFieldBox
          title={getFieldConfig("subTitle").label ?? "서브 제목"}
          required={getFieldConfig("subTitle").required}>
          <Input
            type="text"
            placeholder={getFieldConfig("subTitle").label ?? "서브 제목"}
            className="w-full"
            {...subTitle}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("subType").visible && (
        <LabelFieldBox
          title={getFieldConfig("subType").label ?? "분류"}
          required={getFieldConfig("subType").required}>
          <CommonCodeSingleSelect
            groupCode={`BOARD_TYPE_2`}
            onChange={(data: number) => subType.setSubType(data)}
            value={subType.value}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("thumbnail").visible && (
        <LabelFieldBox
          title={getFieldConfig("thumbnail").label ?? "썸네일 이미지"}
          required={getFieldConfig("thumbnail").required}>
          <ImageUploaderBox
            imageSrc={getDisplayImageUrl(thumbnail.value.path || "")}
            fileInputRef={fileInputRef}
            onImageChange={(image, imageSrc) => {
              thumbnail.setThumbnail((prev) => ({
                ...prev,
                path: imageSrc,
                file: image,
              }));
            }}
          />
        </LabelFieldBox>
      )}

      {getFieldConfig("content").visible && (
        <LabelFieldBox
          title={getFieldConfig("content").label ?? "내용"}
          required={getFieldConfig("content").required}>
          <TiptapEditor
            height={800}
            defaultValue={content.value}
            onChange={content.setContent}
          />
        </LabelFieldBox>
      )}
      {/*
        <LabelFieldBox title="브랜치 정보" required></LabelFieldBox>
          <BranchSelectWidget {...branchWidget} />
        </LabelFieldBox> */}

      {/*<LabelFieldBox title="진행 상태" required>*/}
      {/*  <Select {...processStep} />*/}
      {/*</LabelFieldBox>*/}
    </TextGroup>
  );
};

export default DefaultBoardComponent;
