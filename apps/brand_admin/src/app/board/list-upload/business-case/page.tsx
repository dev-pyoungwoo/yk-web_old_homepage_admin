"use client";
import { BoardType as BoardTypeEnum } from "@/app/api/apiEnums";
import DefaultUploadView from "../components/DefaultUploadView";
import { BoardBusinessCaseSchema, BoardClientReviewSchema } from "../schema";
import {
  find1DepthAnd2DepthBusinessCategory,
  findBranchInformation,
  find2DepthBusinessCategory,
  findLawyer,
} from "../util";
import { Lawyer } from "@/app/api/service/lawyerApi";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { BranchInformationResponseDTO } from "@/app/api/service/branchInformationApi";
import { CenterInformationResponseDTO } from "@/app/api/service/centerInformationApi";
import { BoardSaveWithBlackList } from "../components/InfoViewComponent";

const ListUploadPage = () => {
  const getSchema = (
    commonCodes: CommonCodeResultProps[],
    lawyers: Lawyer[],
    branchInformations: BranchInformationResponseDTO[],
    centers: CenterInformationResponseDTO[],
    blackList: string[]
  ) =>
    BoardBusinessCaseSchema.transform((data) => {
      const branchInformation = branchInformations ?? [];
      const center =
        centers.find((center) => center.name.includes("법무법인")) ?? undefined;
      const depth2BusinessCategoryId = find1DepthAnd2DepthBusinessCategory(
        commonCodes,
        data["1차 분야"],
        data["2차 분야"]
      );
      const branchInformationId = findBranchInformation(
        branchInformation,
        data["사무소명"]
      );
      const businessCategoryIds = find2DepthBusinessCategory(
        commonCodes,
        data["연관 업무분야"]?.split("\n") || []
      );
      const findLawyers = findLawyer(
        branchInformation,
        lawyers,
        data["담당 변호사"]?.split("\n") || []
      );

      let isSave = !!(branchInformationId && depth2BusinessCategoryId);
      // value(문자열)에서 blackList의 단어가 포함되어 있는지 확인하고,
      // 포함된 단어들을 배열로 수집하여 blackListIncludeData에 저장
      const blackListIncludeData: string[] = [];
      Object.entries(data).forEach(([key, value]) => {
        if (typeof value === "string") {
          blackList.forEach((blackText) => {
            if (value.toLowerCase().includes(blackText.toLowerCase())) {
              if (!blackListIncludeData.includes(blackText)) {
                blackListIncludeData.push(blackText);
              }
            }
          });
        }
      });
      const isBlackList = blackListIncludeData.length > 0;

      if (isBlackList) {
        isSave = false;
      }

      // 2차 필수, 사무소 필수
      return {
        isSave,
        isBlackList,
        blackListIncludeData,
        centerSeq: center?.id ?? 0,
        type: BoardTypeEnum.BUSINESS_CASE,
        businessCategoryId:
          isSave && !isBlackList ? depth2BusinessCategoryId : data["2차 분야"],
        branchInformation:
          isSave && !isBlackList ? branchInformationId : data["사무소명"],
        hashTags: data["Tag 키워드"]?.split("\n"),
        businessCategoryIds:
          isSave && !isBlackList
            ? businessCategoryIds
            : data["연관 업무분야"]?.split("\n") || [],
        lawyerIds:
          isSave && !isBlackList
            ? findLawyers
            : data["담당 변호사"]?.split("\n") || [],

        metaTitle: data["제목"],
        metaKeywords: data["Tag 키워드"]?.split("\n").join(","),
        title: data["제목"],
        subTitle: data["의뢰인 유형"], // SubTitle

        // 의뢰인 후기 전용
        description: data["경위"],
        metaDescription: data["경위"],
        result: data["결과 요약"],
        engId: data["ENG_ID\n(파일명이관시 필요 값)"] || undefined,
        boardContents: [
          { key: "LAWYER_SEARCH_REASON_SECTION_TITLE", content: data["제목"] },
          {
            key: "LAWYER_SEARCH_REASON_SECTION_SUB_CONTENT1",
            content: data["경위"],
          },
          {
            key: "CASE_ISSUE_SECTION_SUB_CONTENT1",
            content: data["사건의 특징"],
          },
          {
            key: "CASE_RESULT_INFO1",
            content: data["결과 요약"],
          },
          {
            key: "CASE_RESULT_INFO2",
            content: data["사건의 결과"],
          },
          {
            key: "SUPPORT_CONTENT_CONTENT",
            content: data["조력 내용"],
          },
          {
            key: "CASE_RESULT_MEANING_SECTION_CONTENT",
            content: data["사건 결과의 의의"],
          },
          {
            key: "CASE_RESULT_SECTION_IMAGE_URL",
            content: data["판결문 파일명"],
          },
        ],
      } as unknown as BoardSaveWithBlackList;
    });

  return (
    <div>
      <h2 className="text-6xl font-bold">업무사례 일괄 등록</h2>
      <DefaultUploadView getSchema={getSchema} type="BUSINESS_CASE" />
    </div>
  );
};

export default ListUploadPage;
