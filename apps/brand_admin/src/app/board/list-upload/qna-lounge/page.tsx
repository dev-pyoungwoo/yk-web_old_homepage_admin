"use client";
import { BoardType as BoardTypeEnum } from "@/app/api/apiEnums";
import DefaultUploadView from "../components/DefaultUploadView";
import { BoardQnALoungeSchema } from "../schema";
import {
  find1DepthAnd2DepthBusinessCategory,
  find2DepthBusinessCategory,
} from "../util";
import { Lawyer } from "@/app/api/service/lawyerApi";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import { BranchInformationResponseDTO } from "@/app/api/service/branchInformationApi";
import { CenterInformationResponseDTO } from "@/app/api/service/centerInformationApi";
import { BoardSaveWithBlackList } from "../components/InfoViewComponent";
import { SubTitle } from "chart.js";

const ListQnALoungeUploadPage = () => {
  const getSchema = (
    commonCodes: CommonCodeResultProps[],
    _: Lawyer[],
    __: BranchInformationResponseDTO[],
    centers: CenterInformationResponseDTO[],
    blackList: string[]
  ) =>
    BoardQnALoungeSchema.transform((data) => {
      const center =
        centers.find((center) => center.name.includes("법무법인")) ?? undefined;
      const depth2BusinessCategoryId = find1DepthAnd2DepthBusinessCategory(
        commonCodes,
        data["1차 분야"],
        data["2차 분야"]
      );
      const businessCategoryIds = find2DepthBusinessCategory(
        commonCodes,
        data["연관 2차 분야\n(최대 6개)"]?.split("\n") || []
      );

      let isSave = !!depth2BusinessCategoryId;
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
        type: BoardTypeEnum.QA, // 이놈
        businessCategoryId:
          isSave && !isBlackList ? depth2BusinessCategoryId : data["2차 분야"],
        hashTags: data["Tag 키워드\n(최대 5개)"]?.split("\n"),
        businessCategoryIds:
          isSave && !isBlackList
            ? businessCategoryIds
            : data["연관 2차 분야\n(최대 6개)"]?.split("\n") || [],
        metaTitle: data["질문 제목"],
        metaKeywords: data["Tag 키워드\n(최대 5개)"]?.split("\n").join(","),
        title: data["질문 제목"],

        // 의뢰인 후기 전용
        description: data["질문 내용"],
        metaDescription: data["질문 내용"],
        subTitle: data["의뢰인 유형"],
        boardContents: [
          {
            key: "TARGET_PERSON",
            content: data["의뢰인 유형"],
          },
          {
            key: "QUESTION_CONTENT1",
            content: data["질문 내용"],
          },
          {
            key: "QUESTION_CONTENT2",
            content: data["답변 내용"],
          },
        ],
      } as unknown as BoardSaveWithBlackList;
    });

  return (
    <div>
      <h2 className="text-6xl font-bold">의뢰인 후기 일괄 등록</h2>
      <DefaultUploadView getSchema={getSchema} type="QNA_LOUNGE" />
    </div>
  );
};

export default ListQnALoungeUploadPage;
