"use client";

import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { DataType, Input, Select, TextArea } from "@/components/inputs";
import * as React from "react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import useForm from "@/hooks/useForm";
import {
  BusinessProcessType,
  updateBoardBusinessCategory,
} from "@/app/api/service/boardBusinessApi";
import SearchMultiSelect from "@/components/inputs/SearchMultiSelect";
import ImageUploaderBox from "@/components/box/ImageUploaderBox";
import LabelField from "@/components/box/LabelFieldBox";
import MultiInputBox from "@/components/inputs/MultiInputBox";
import { TreeSelect } from "@/components/TreeSelect";
import { TreeItem } from "@/components/TreeSelect/types";
import { useFileState } from "@/hooks/useFileHook";
import { InfoButton, PrimaryButton, ToggleSwitch } from "@/components/buttons";
import TiptapEditor from "@/components/editor/TiptapEditor";
import { getApiData } from "@/app/category/hooks/useBusinessCategory";
import MetaTagsInputs, {
  MetaTagValues,
} from "@/app/board/components/MetaTagInputProps";
import { ConceptSubItem } from "@/app/category/component/BusinessCategoryCreate";
import { getImgUrl } from "@/lib";
import {
  editorContainerStyle,
  editorSize,
} from "@/app/board/constants/boardConstants";
import {
  buildBusinessProcessList,
  getProp,
  transformContents,
} from "@/app/board/utils/util";
import { resultHashtag } from "@/app/api/types";

export type BoardBusinessUpdateStateProps = MetaTagValues & {
  id: number;
  title: string;
  description?: string;
  businessCategoryId: number | undefined;
  representativeLawyer?: number;
  conceptTitle: string;
  conceptSub: ConceptSubItem[];
  processTitle: string;
  process: BusinessProcessType[];
  supportContentTitle: string;
  supportContentGreeting: string;
  supportContentContent: string;
  businessCategoryIds?: number[];
  hashTags?: string[];
  uploadFile?: File;
  conceptImg?: string;
  status: string;
};

export type BoardProcessItem = {
  title: string;
  content: string;
  type: string;
};

export type BoardBusinessCategory = {
  contents: Record<string, unknown>;
} & {
  [key: string]: BoardProcessItem[] | Record<string, unknown>; // process1, process2 등 유동적인 키
};

type BoardBusinessUpdateProps = {
  businessCategories: CommonCodeResultProps[];
  relatedBusinessCategories: CommonCodeResultProps[];
  lawyers: DataType[];
  initData: BoardBusinessCategory;
};

const BoardBusinessUpdate = ({
  businessCategories,
  relatedBusinessCategories,
  lawyers,
  initData,
}: BoardBusinessUpdateProps) => {
  const board = initData.contents;
  const contents: Record<string, unknown> = transformContents(
    board.contents as string
  );

  /* 프로세스 데이터 생성 */
  const processGroups: Record<string, unknown[]> = {};
  Object.entries(initData)
    .filter(([key]) => /^process\d+$/.test(key))
    .forEach(([key, value]) => {
      processGroups[key] = Array.isArray(value) ? value : [value];
    });
  const processTitleList = contents.processSubTitle as string[];
  const process = buildBusinessProcessList(processGroups, processTitleList);

  /* 콘텐트 정보 데이터 */
  const conceptSubCount = contents.conceptSubTitle as string[];
  const conceptSub = conceptSubCount.map((item, index) => {
    let arr = [];
    if (Array.isArray(contents?.conceptSubContent)) {
      arr = contents?.conceptSubContent;
    }
    const a: ConceptSubItem = {
      title: item,
      content: arr[index],
    };
    return a;
  });

  /* 해시태그 데이터 */
  const hashTags = board.hashTags as resultHashtag[];
  const keywords: string[] = hashTags.map((item) => item.keyword);
  const conceptImg = getImgUrl(contents.conceptImg as string);

  const {
    values: initValues,
    handleChange,
    handlePropValueChange,
    setValues,
  } = useForm<BoardBusinessUpdateStateProps>({
    id: getProp<number>(board, "id", 0),
    metaTitle: getProp<string>(board, "metaTitle", ""),
    metaKeywords: getProp<string>(board, "metaKeywords", ""),
    metaDescription: getProp<string>(board, "metaKeywords", ""),
    title: getProp<string>(board, "title", ""),
    businessCategoryId: getProp<number>(board, "businessCategoryId", 0),
    conceptTitle: getProp<string>(contents, "conceptTitle", ""),
    conceptSub: conceptSub,
    processTitle: getProp<string>(contents, "processTitle", ""),
    process: process,
    supportContentTitle: getProp<string>(contents, "supportContentTitle", ""),
    supportContentGreeting: getProp<string>(
      contents,
      "supportContentGreeting",
      ""
    ),
    supportContentContent: getProp<string>(
      contents,
      "supportContentContent",
      ""
    ),
    businessCategoryIds: getProp<number[]>(board, "businessCategories", []),
    hashTags: keywords || [],
    conceptImg: getProp<string>(contents, "conceptImg", ""),
    status: getProp<string>(board, "status", "ENABLED"),
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  // 이미지 Handler
  const {
    handler: handleFileChange,
    src: imageSrc,
    setSrc,
  } = useFileState(handlePropValueChange, "uploadFile", "conceptImg");

  // 이미지 초기 세팅(값이 있는경우만)
  useEffect(() => {
    const initialImageUrl = conceptImg ?? "";

    if (initialImageUrl) {
      setSrc(initialImageUrl);
    }
  }, []);

  const [isBusinessChecked] = useState(true);
  // 변호사 -> 선택
  const [processData, setProcessData] = useState<BusinessProcessType[]>([]);

  useEffect(() => {
    setProcessData(initValues.process);
  }, []);

  /* multiInput 변경감지 */
  const handleItemsChange = useCallback(
    (newItems: string[]) => {
      handlePropValueChange("hashTags", newItems);
    },
    [handlePropValueChange]
  );

  const handleBulkTitleUpdate = useCallback((businessCategoryId: number) => {
    let findCategory: CommonCodeResultProps | undefined;
    let findCategoryParent: CommonCodeResultProps | undefined;

    for (const depth1 of businessCategories) {
      findCategory = depth1.children.find(
        (depth2) => depth2.id === businessCategoryId
      );

      if (findCategory) {
        findCategoryParent = depth1 || ({} as CommonCodeResultProps);
        break;
      }
    }

    const businessCategoryName = findCategory?.name || "";
    const parentCategoryName = findCategoryParent?.name || "";

    setValues((prevState) => {
      return {
        ...prevState,
        title: `${businessCategoryName}`,
        conceptTitle: `${businessCategoryName}의 개념 및 처벌 수위`,
        conceptSub: [
          {
            title: `${businessCategoryName}의 개념`,
            content: prevState.conceptSub?.[0]?.content || "",
          },
          {
            title: `${businessCategoryName}의 처벌수위`,
            content: prevState.conceptSub?.[1]?.content || "",
          },
          ...(prevState.conceptSub?.slice(2) || []),
        ],
        processTitle: `YK ${parentCategoryName} 분야 업무 프로세스`,
        supportContentTitle: `YK ${parentCategoryName} 변호사의 조력 내용`,
      };
    });
  }, []);
  const handleChangeSectionTitle = (sectionIndex: number, value: string) => {
    setProcessData((prev) => {
      const updated = [...prev];
      updated[sectionIndex] = {
        ...updated[sectionIndex],
        title: value,
      };

      handlePropValueChange("process", updated);
      return updated;
    });
  };

  /**
   * 새로운 프로세스 섹션을 추가하는 함수
   * 각 섹션은 subTitle, Steps 배열(기본적으로 3개의 빈 스텝) 포함
   */
  const handleAddProcessSection = () => {
    setProcessData((prev) => {
      // 새로운 섹션 생성
      const newSection = {
        title: "",
        steps: [
          { title: "", content: "" },
          { title: "", content: "" },
          { title: "", content: "" },
        ],
      };

      // 기존 배열에 새 섹션 추가
      const updatedProcess = [...prev, newSection];

      // 상태 업데이트
      handlePropValueChange("process", updatedProcess);

      return updatedProcess;
    });
  };

  /* 서브 콘텐츠 추가 함수 */
  const handleAddConceptSub = () => {
    handlePropValueChange("conceptSub", [
      ...initValues.conceptSub,
      { title: "", content: "" },
    ]);
  };

  /* 서브 콘텐츠 삭제 함수 */
  const handleDeleteConceptSub = (index: number) => {
    const updated = initValues.conceptSub.filter((_, idx) => idx !== index);
    handlePropValueChange(
      "conceptSub",
      updated.length ? updated : [{ title: "", content: "" }]
    );
  };

  /* 콘텐츠 내용 UPDATE */
  const handleConceptSubChange = (
    index: number,
    field: "title" | "content",
    value: string
  ) => {
    const updatedSub = initValues.conceptSub.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    });

    handlePropValueChange("conceptSub", updatedSub);
  };

  /**
   * 특정 인덱스의 업무 프로세스 섹션을 삭제하는 함수
   * @param sectionIndex 삭제할 프로세스 섹션의 인덱스
   */
  const handleDeleteProcessSection = (sectionIndex: number) => {
    setProcessData((prev) => {
      // 최소 1개의 섹션은 유지
      if (prev.length <= 1) {
        const emptySection = {
          title: "",
          steps: [
            { title: "", content: "" },
            { title: "", content: "" },
            { title: "", content: "" },
          ],
        };

        handlePropValueChange("process", [emptySection]);
        return [emptySection];
      }

      // 해당 인덱스의 섹션을 제외한 새 배열 생성
      const updatedProcess = prev.filter((_, idx) => idx !== sectionIndex);

      // 상태 업데이트
      handlePropValueChange("process", updatedProcess);

      return updatedProcess;
    });
  };

  // 업무 프로세스 내용 update
  const handleChangeStep = (
    sectionIndex: number,
    stepIndex: number,
    title: string,
    content: string
  ) => {
    setProcessData((prev) => {
      const updatedProcess = prev.map((section, idx) => {
        if (idx === sectionIndex) {
          const updatedSteps = section.steps.map((step, stepIdx) => {
            if (stepIdx === stepIndex) {
              return { title, content };
            }
            return step;
          });

          return {
            ...section,
            steps: updatedSteps,
          };
        }
        return section;
      });

      handlePropValueChange("process", updatedProcess);
      return updatedProcess;
    });
  };

  /* 담당 변호사 변경 handler */
  const handleRepresentativeLawyerChange = (selected: DataType[]) => {
    const selectedLawyer = selected[0];
    // 대표 변호사 UPDATE
    handlePropValueChange(
      "representativeLawyer",
      selectedLawyer && selectedLawyer.id ? selectedLawyer.id : 0
    );
  };

  return (
    <SaveContainerBox<BoardBusinessUpdateStateProps>
      initialValues={{} as BoardBusinessUpdateStateProps}
      state={initValues}
      redirectUrl={"./"}
      title={"업무분야 등록"}
      validation={() => {
        return true;
      }}
      onSave={async (data) => {
        const apiData = getApiData(businessCategories, data);
        await updateBoardBusinessCategory(initValues.id, apiData);
      }}>
      <TextGroup>
        <section className={"flex flex-col gap-[5rem]"}>
          {/* 1. 메타 태그 */}
          <MetaTagsInputs
            values={{
              metaTitle: initValues.metaTitle,
              metaKeywords: initValues.metaKeywords,
              metaDescription: initValues.metaDescription,
            }}
            onChange={handleChange}
            handlePropValueChange={
              handlePropValueChange as (key: string, value: string) => void
            }
          />

          {/* 2. 업무분야 콘텐츠 */}
          <section className={`border-t border-solid border-gray-200`}>
            <LabelFieldBox title={"노출여부"} required={true}>
              {/* 사용 여부 */}
              <div className="flex items-center gap-4">
                <ToggleSwitch
                  disabled={false}
                  isSelected={initValues?.status}
                  onToggle={(data: string | boolean) => {
                    handlePropValueChange("status", data as string);
                  }}
                />
              </div>
            </LabelFieldBox>
            <LabelFieldBox title={"업무분야"} required={true}>
              <Select
                items={businessCategories}
                name={"businessCategory"}
                disabled={true}
                textKey={"name"}
                mode={"group"}
                value={initValues.businessCategoryId}
                // value={193}
                onChange={(event) => {
                  const businessCategoryId = Number(event.currentTarget.value);
                  if (businessCategoryId) {
                    handleBulkTitleUpdate(businessCategoryId);
                  }

                  handlePropValueChange(
                    "businessCategoryId",
                    event.currentTarget.value
                      ? businessCategoryId
                      : event.currentTarget.value
                  );
                }}>
                <option value={""}>선택</option>
              </Select>
            </LabelFieldBox>

            <LabelFieldBox title={"연관 업무분야"}>
              <TreeSelect
                items={relatedBusinessCategories as TreeItem[]}
                name={"businessCategory"}
                multiple={true}
                placeholder={"업무분야를 선택해 주세요"}
                defaultValue={initValues.businessCategoryIds}
                onChange={(data) =>
                  handlePropValueChange("businessCategoryIds", data)
                }
              />
            </LabelFieldBox>

            <LabelFieldBox title={"키워드"}>
              <MultiInputBox
                items={initValues.hashTags ?? []}
                onItemsChange={handleItemsChange}
              />
            </LabelFieldBox>

            <LabelFieldBox title={"제목"} required={true}>
              <Input
                disabled={!isBusinessChecked}
                value={initValues.title}
                name={"title"}
                onChange={handleChange}
              />
            </LabelFieldBox>

            <LabelFieldBox title={"콘텐츠 제목"}>
              <Input
                disabled={!isBusinessChecked}
                value={initValues.conceptTitle}
                name={"conceptTitle"}
                onChange={handleChange}
              />
            </LabelFieldBox>

            {initValues.conceptSub.map((subItem, index) => (
              <Fragment key={index}>
                <div className="relative">
                  <LabelFieldBox title={`서브 ${index + 1} 콘텐츠 제목`}>
                    <div className="flex items-center justify-between gap-[1rem]">
                      <Input
                        disabled={!isBusinessChecked}
                        value={subItem.title}
                        name={`conceptSub[${index}].title`}
                        onChange={(e) =>
                          handleConceptSubChange(
                            index,
                            "title",
                            e.currentTarget.value
                          )
                        }
                      />
                      <InfoButton
                        title={"삭제"}
                        variant={"danger"}
                        onClick={() => handleDeleteConceptSub(index)}
                      />
                    </div>
                  </LabelFieldBox>

                  <LabelFieldBox
                    title={`서브 ${index + 1} 콘텐츠 설명`}
                    {...editorContainerStyle}>
                    <TiptapEditor
                      className={editorSize}
                      defaultValue={subItem.content}
                      onChange={(value) =>
                        handleConceptSubChange(index, "content", value)
                      }
                    />
                  </LabelFieldBox>
                </div>
              </Fragment>
            ))}

            <LabelField
              title={"이미지 등록"}
              contentsClassName={`flex gap-[1rem] items-center`}
              isError={false}>
              <ImageUploaderBox
                imageSrc={imageSrc as string} // 이미지 소스 상태 전달
                fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} // ref 전달
                onImageChange={handleFileChange}
              />
            </LabelField>

            <div className="flex justify-end mt-4">
              <PrimaryButton
                type="button"
                className="px- py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                title={"콘텐츠 추가"}
                onClick={handleAddConceptSub}
              />
            </div>
          </section>

          {/* 3. 업무 프로세스 */}
          <section className={`border-t border-solid border-gray-200`}>
            <LabelFieldBox title={"업무 프로세스 제목"}>
              <Input
                value={initValues.processTitle}
                name={"processTitle"}
                onChange={handleChange}
              />
            </LabelFieldBox>

            {processData.map((section, sectionIndex) => {
              return (
                <Fragment key={sectionIndex}>
                  <LabelFieldBox title={`프로세스 단계 제목`}>
                    <div className="flex items-center justify-between gap-[1rem]">
                      <Input
                        value={section.title}
                        name={`process[${sectionIndex}].title`}
                        onChange={(event) => {
                          handleChangeSectionTitle(
                            sectionIndex,
                            event.currentTarget.value
                          );
                        }}
                      />
                      <InfoButton
                        variant={"danger"}
                        title={"삭제"}
                        onClick={() =>
                          handleDeleteProcessSection(sectionIndex)
                        }></InfoButton>
                    </div>
                  </LabelFieldBox>

                  {section.steps.map((step, stepIndex) => {
                    const num = stepIndex + 1;

                    return (
                      <Fragment key={stepIndex}>
                        <LabelFieldBox
                          title={`업무 프로세스 Step${num} - 제목`}>
                          <Input
                            value={step.title}
                            onChange={(event) => {
                              handleChangeStep(
                                sectionIndex,
                                stepIndex,
                                event.currentTarget.value,
                                step.content
                              );
                            }}
                          />
                        </LabelFieldBox>

                        <LabelFieldBox
                          title={`업무 프로세스 Step${num} - 내용`}>
                          <TextArea
                            value={step.content}
                            onChange={(value) =>
                              handleChangeStep(
                                sectionIndex,
                                stepIndex,
                                step.title,
                                value.target.value
                              )
                            }
                          />
                        </LabelFieldBox>
                      </Fragment>
                    );
                  })}
                </Fragment>
              );
            })}

            <div className="flex justify-end mt-4 gap-[1rem]">
              {/*<InfoButton*/}
              {/*  title={"프로세스 저장"}*/}
              {/*  // onClick={handleAddConceptContent}>*/}
              {/*/>*/}
              <PrimaryButton
                title={"프로세스 추가"}
                onClick={handleAddProcessSection}
              />
            </div>
          </section>

          {/*  4. 조력내용 */}
          <section className={`border-t border-solid border-gray-200`}>
            <LabelFieldBox title={"대표 변호사"}>
              <SearchMultiSelect
                items={lawyers}
                placeholder="대표 변호사 선택"
                value={[initValues.representativeLawyer ?? 0]}
                onChange={handleRepresentativeLawyerChange}
                max_selectable={1}
              />
            </LabelFieldBox>

            <LabelFieldBox title={"콘텐츠 제목"}>
              <Input
                value={initValues.supportContentTitle}
                name={"supportContentTitle"}
                onChange={handleChange}
              />
            </LabelFieldBox>

            <LabelFieldBox title={"인사말"}>
              <TextArea
                value={initValues.supportContentGreeting}
                name={"supportContentGreeting"}
                onChange={handleChange}
              />
            </LabelFieldBox>

            <LabelFieldBox title={"조력 내용"} {...editorContainerStyle}>
              <TiptapEditor
                className={editorSize}
                defaultValue={initValues.supportContentContent}
                onChange={(text: string) =>
                  handlePropValueChange("supportContentContent", text)
                }
              />
            </LabelFieldBox>
          </section>
        </section>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default BoardBusinessUpdate;
