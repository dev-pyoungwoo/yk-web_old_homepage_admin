import { BoardBusinessCreateStateProps } from "@/app/category/component/BusinessCategoryCreate";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import {
  BoardBusinessSaveApiProps,
  BusinessProcessType,
  CreateBusinessProcess,
} from "@/app/api/service/boardBusinessApi";
import { BoardBusinessUpdateStateProps } from "@/app/category/component/BusinessCategoryUpdate";

export function flattenContent(
  data: BoardBusinessCreateStateProps | BoardBusinessUpdateStateProps
) {
  const result = [];

  // conceptTitle
  if (data.conceptTitle)
    result.push({ key: "CONCEPT_TITLE", content: data.conceptTitle });

  // conceptSub
  data.conceptSub?.forEach((item, index) => {
    const idx = index + 1;
    if (item.title !== "" && item.content !== "") {
      result.push({
        key: `CONCEPT_SUB_TITLE${idx}`,
        content: item.title,
      });
      result.push({
        key: `CONCEPT_SUB_CONTENT${idx}`,
        content: item.content,
      });
    }
  });

  // processTitle
  if (data.processTitle)
    result.push({ key: "PROCESS_TITLE", content: data.processTitle });

  // process
  data.process?.forEach((item, index) => {
    const idx = index + 1;
    result.push({
      key: `PROCESS_SUB_TITLE${idx}`,
      content: item.title || "",
    });
  });

  // supportContent
  if (data.supportContentTitle)
    result.push({
      key: "SUPPORT_CONTENT_TITLE",
      content: data.supportContentTitle || "",
    });
  if (data.supportContentGreeting)
    result.push({
      key: "SUPPORT_CONTENT_GREETING",
      content: data.supportContentGreeting || "",
    });
  if (data.supportContentContent)
    result.push({
      key: "SUPPORT_CONTENT_CONTENT",
      content: data.supportContentContent || "",
    });

  // representativeLawyer
  if (data.representativeLawyer)
    result.push({
      key: "REPRESENTATIVE_LAWYER",
      content: String(data.representativeLawyer),
    });

  // 콘텐츠 이미지
  if (typeof data.conceptImg === "string" && data.conceptImg)
    result.push({
      key: "CONCEPT_IMG",
      content: data.conceptImg ?? "",
    });

  return result;
}

/* html tag 샤샤샥 벗기기 */
function stripHtml(htmlString: string) {
  const temp = document.createElement("div");
  temp.innerHTML = htmlString;
  return temp.innerText; // 또는 textContent
}

export const getApiData = (
  businessCategories: CommonCodeResultProps[],
  data: BoardBusinessCreateStateProps | BoardBusinessUpdateStateProps
): BoardBusinessSaveApiProps => {
  const boardContents = flattenContent(data);
  const process = transformProcessData(
    data.process,
    data.businessCategoryId as number
  );

  return {
    businessCategoryId: data.businessCategoryId,
    title: data.title,
    boardContents: boardContents,
    process: process,
    description: stripHtml(data.conceptSub[0].content) ?? "",
    metaTitle: data.metaTitle ?? "",
    metaKeywords: data.metaKeywords ?? "",
    metaDescription: data.metaDescription ?? "",
    businessCategoryIds: data.businessCategoryIds as number[],
    hashTags: data.hashTags as string[],
    uploadFile: data.uploadFile,
    status: data.status,
  };
};

/* 업무 프로세스 flat function */
const transformProcessData = (
  processData: BusinessProcessType[],
  businessCategorySeq: number
): CreateBusinessProcess[] => {
  return processData.flatMap((group, index) => {
    const type = `PROCESS${index + 1}`;

    return group.steps.map((step) => ({
      businessCategorySeq,
      type,
      title: step.title,
      content: step.content,
    }));
  });
};
