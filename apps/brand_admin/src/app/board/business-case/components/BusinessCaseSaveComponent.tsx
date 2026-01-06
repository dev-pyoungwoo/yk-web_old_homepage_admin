"use client";

import DefaultBoardComponent, {
  useDefaultBoardComponentHook,
} from "@/app/board/components/DefaultBoardComponent";
import { useBusinessCase } from "@/app/board/business-case/hooks/businessCaseHook";
import BusinessCase from "@/app/board/business-case/components/BusinessCase";
import {
  BoardBusinessCaseSave,
  BoardBusinessResponse,
  BusinessCaseContentType,
  createBoardBusinessCase,
  updateBoardBusinessCase,
} from "@/app/api/service/businessCaseApi";
import { StringRecord, transformContents } from "@/app/board/utils/util";
import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMessageStore } from "@/store/MessageStore";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import { BoardType } from "@/app/api/apiEnums";

const BusinessCaseUpdateComponent = ({
  initData,
}: {
  initData: BoardBusinessResponse;
}) => {
  const router = useRouter();
  const { actions: handleMessage } = useMessageStore();

  const defaultBoardComponentHook = useDefaultBoardComponentHook(
    {
      ...initData,
      centerSeq: initData?.centerSeq || 52,
      hashTags: initData?.hashTags?.map((tag) => tag.keyword),
      businessCategoryIds: initData?.businessCategories,
      lawyerIds: initData?.lawyers?.map((lawyer) => lawyer.id) || [],
    },
    BoardType.BUSINESS_CASE
  );
  const contents = initData.contents;

  const boardData = transformContents(
    contents as unknown as StringRecord
  ) as BusinessCaseContentType;

  const businessCaseHook = useBusinessCase({
    lawyerSearchReasonSectionSubContent:
      boardData.lawyerSearchReasonSectionSubContent,
    caseIssueSectionSubContent: boardData.caseIssueSectionSubContent,
    supportContentContent: boardData.supportContentContent,
    caseResultInfo: boardData.caseResultInfo,
    caseResultMeaningSectionContent: boardData.caseResultMeaningSectionContent,
    caseResultSectionImageUrl: boardData.caseResultSectionImageUrl,
    caseResultSectionImage: undefined,
  });

  // 저장 Handler
  const handleSave = useCallback(async () => {
    handleMessage.confirm("저장하시겠습니까?", async () => {
      // 콜백을 async로 변경`
      const isNew = initData.id === undefined || initData.id === null;

      const { data } = businessCaseHook.validate();
      const { caseResultSectionImage, ...rest } = data;

      try {
        if (isNew) {
          const createData = defaultBoardComponentHook.createValidate(
            BoardType.BUSINESS_CASE
          );
          await createBoardBusinessCase({
            ...createData,
            boardContents: rest.contents,
            judgmentImage: caseResultSectionImage?.files?.[0],
            thumbnail: createData.thumbnail?.file,
          } as BoardBusinessCaseSave);
        } else {
          const updateData = defaultBoardComponentHook.updateValidate(
            initData.id,
            BoardType.BUSINESS_CASE
          );
          if (updateData) {
            await updateBoardBusinessCase(initData.id, {
              ...updateData,
              boardContents: rest.contents,
              judgmentImage: caseResultSectionImage?.files?.[0],
              thumbnail: updateData.thumbnail?.file,
            } as BoardBusinessCaseSave);
          }
        }
        router.push("./");
      } catch (error) {
        console.error(isNew ? "등록 실패" : "업데이트 실패", error);
      }
    });
  }, [initData, businessCaseHook, defaultBoardComponentHook]);

  return (
    <div>
      <h1 className={`text-heading1`}>업무사례 등록/수정</h1>
      <br />
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      <br />
      <br />
      <h2 className={`text-heading2`}>내용</h2>
      <br />
      <BusinessCase {...businessCaseHook} />
      <div className={`flex justify-between gap-[2rem] pt-[5rem]`}>
        <div className={`invisible`}></div>
        <PrimaryButton
          title={"저장"}
          size={"lg"}
          type={"submit"}
          onClick={handleSave}
        />
        <InfoButton
          title={"목록으로"}
          size={"lg"}
          onClick={() => router.replace("./")}
        />
      </div>
    </div>
  );
};

export default BusinessCaseUpdateComponent;
