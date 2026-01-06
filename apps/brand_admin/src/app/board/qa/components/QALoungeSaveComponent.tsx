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
import QALounge from "@/app/board/qa/components/QALounge";
import { useQAHook } from "@/app/board/qa/hooks/qaLoungeHook";
import {
  BoardQALoungeResponse,
  BoardQALoungeSave,
  createBoardQALounge,
  QALoungeContentType,
  updateBoardQALounge,
} from "@/app/api/service/QALoungeApi";
import { BoardType } from "@/app/api/apiEnums";

const ClientReviewSaveComponent = ({
  initData,
}: {
  initData: BoardQALoungeResponse;
}) => {
  const router = useRouter();
  const { actions: handleMessage } = useMessageStore();

  const defaultBoardComponentHook = useDefaultBoardComponentHook({
    ...initData,
    centerSeq: initData?.centerSeq || 52,
    hashTags: initData?.hashTags?.map((tag) => tag.keyword),

    // subType이 null이면 0 default값 / 값이 있으면 객체 ==> 추후 변경되면 삭제
    subType:
      typeof initData?.subType === "object" && initData?.subType !== null
        ? initData.subType.id
        : (initData?.subType ?? undefined),
  });
  const contents = initData.contents;

  const boardData = transformContents(
    contents as unknown as StringRecord
  ) as QALoungeContentType;

  const QALoungeHook = useQAHook({ ...boardData });

  // 저장 Handler
  const handleSave = useCallback(async () => {
    handleMessage.confirm("저장하시겠습니까?", async () => {
      // 콜백을 async로 변경`
      const isNew = initData.id === undefined || initData.id === null;
      const data = QALoungeHook.validate();
      const contentsResultData = data.data; // data 배열안에 실제 내용 data가 있음

      try {
        if (isNew) {
          const createData = defaultBoardComponentHook.createValidate(
            BoardType.QA
          );
          await createBoardQALounge({
            ...createData,
            boardContents: contentsResultData,
          } as BoardQALoungeSave);
        } else {
          const updateData = defaultBoardComponentHook.updateValidate(
            initData.id,
            BoardType.QA
          );
          await updateBoardQALounge(initData.id, {
            ...updateData,
            boardContents: contentsResultData,
          } as BoardQALoungeSave);
        }
        router.push("./");
      } catch (error) {
        console.error(isNew ? "등록 실패" : "업데이트 실패", error);
      }
    });
  }, [initData, QALoungeHook, defaultBoardComponentHook]);

  return (
    <div>
      <h1 className={`text-heading1`}>Q&A 라운지 등록/수정</h1>
      <br />
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      <br />
      <br />
      <h2 className={`text-heading2`}>내용</h2>
      <br />
      <QALounge {...QALoungeHook} />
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
