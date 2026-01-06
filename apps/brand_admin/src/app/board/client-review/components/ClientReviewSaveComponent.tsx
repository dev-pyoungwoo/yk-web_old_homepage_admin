"use client";

import DefaultBoardComponent, {
  useDefaultBoardComponentHook,
} from "@/app/board/components/DefaultBoardComponent";
import { StringRecord, transformContents } from "@/app/board/utils/util";
import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMessageStore } from "@/store/MessageStore";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import ClientReview from "@/app/board/client-review/components/ClientReview";
import { useClientReviewHook } from "@/app/board/client-review/hooks/clientReviewHook";
import {
  BoardClientReviewResponse,
  BoardClientReviewSave,
  ClientReviewContentType,
  createBoardClientReview,
  updateBoardClientReview,
} from "@/app/api/service/boardClientReviewApi";
import { BoardType } from "@/app/api/apiEnums";

const ClientReviewSaveComponent = ({
  initData,
}: {
  initData: BoardClientReviewResponse;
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
    BoardType.CLIENT_REVIEW
  );
  const contents = initData.contents;

  const boardData = transformContents(
    contents as unknown as StringRecord
  ) as ClientReviewContentType;

  const clientReviewHook = useClientReviewHook({ ...boardData });

  // 저장 Handler
  const handleSave = useCallback(async () => {
    handleMessage.confirm("저장하시겠습니까?", async () => {
      // 콜백을 async로 변경`
      const isNew = initData.id === undefined || initData.id === null;

      const data = clientReviewHook.validate();

      try {
        if (isNew) {
          const createData = defaultBoardComponentHook.createValidate(
            BoardType.CLIENT_REVIEW
          );
          await createBoardClientReview({
            ...createData,
            boardContents: data,
            thumbnail: createData.thumbnail?.file,
          } as BoardClientReviewSave);
        } else {
          const updateData = defaultBoardComponentHook.updateValidate(
            initData.id,
            BoardType.CLIENT_REVIEW
          );
          if (updateData) {
            await updateBoardClientReview(initData.id, {
              ...updateData,
              boardContents: data,
              thumbnail: updateData.thumbnail?.file,
            } as BoardClientReviewSave);
          }
        }
        router.push("./");
      } catch (error) {
        console.error(isNew ? "등록 실패" : "업데이트 실패", error);
      }
    });
  }, [initData, clientReviewHook, defaultBoardComponentHook]);

  return (
    <div>
      <h1 className={`text-heading1`}>의뢰인후기 등록/수정</h1>
      <br />
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      <br />
      <br />
      <h2 className={`text-heading2`}>내용</h2>
      <br />
      <ClientReview {...clientReviewHook} />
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

export default ClientReviewSaveComponent;
