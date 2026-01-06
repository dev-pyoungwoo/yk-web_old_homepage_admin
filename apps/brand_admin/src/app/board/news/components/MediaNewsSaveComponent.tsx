"use client";

import DefaultBoardComponent, {
  useDefaultBoardComponentHook,
} from "@/app/board/components/DefaultBoardComponent";
import React, { useCallback } from "react";
import MediaNewsContents from "@/app/board/news/components/MediaNewsContents";
import {
  BoardMediaNewsResponse,
  BoardMediaNewsSave,
  CreateBoardMediaNews,
  UpdateBoardMediaNews,
} from "@/app/api/service/boardMediaNewsApi";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import { useMessageStore } from "@/store/MessageStore";
import { useRouter } from "next/navigation";
import { BoardType } from "@/app/api/apiEnums";
import { useMediaNews } from "@/app/board/news/hooks/mediaNewsHook";

type MedeaNewsSaveComponentProps = {
  initData: BoardMediaNewsResponse;
};

const MediaNewsSaveComponent = ({ initData }: MedeaNewsSaveComponentProps) => {
  const router = useRouter();
  const { actions: handleMessage } = useMessageStore();

  const defaultBoardComponentHook = useDefaultBoardComponentHook(
    {
      ...initData,
      subType: initData?.subType?.id ?? 0,
      centerSeq: initData?.centerSeq,
      hashTags: initData?.hashTags?.map((tag) => tag.keyword),
      businessCategoryIds: initData?.businessCategories,
      thumbnail: {
        id: initData.thumbnail?.id,
        path: initData.thumbnail?.path,
        groupId: initData.thumbnail?.groupId,
        name: initData.thumbnail?.name,
        originalFileName: initData.thumbnail?.originalFileName,
        file: null,
      },
      lawyerIds: initData?.lawyers?.map((lawyer) => lawyer.id) || [],
    },
    BoardType.MEDIA_NEWS
  );

  const contents = initData?.contents;
  const mediaNewsHook = useMediaNews({
    reporterInfo: contents?.reporterInfo,
    headlineSummary: contents?.headlineSummary ?? "",
    originalUrl: contents?.originalUrl ?? "",
    publishedDate: contents?.publishedDate ?? "",
  });

  // 저장 Handler
  const handleSave = useCallback(async () => {
    handleMessage.confirm("저장하시겠습니까?", async () => {
      // 콜백을 async로 변경`
      const isNew = initData.id === undefined || initData.id === null;
      try {
        const contents = mediaNewsHook.validate();

        /* description 생성 */
        const html = mediaNewsHook.news.headlineSummary as string;

        const container = document.createElement("div");
        container.innerHTML = html;

        const paragraphs = container.querySelectorAll("p");
        const texts = Array.from(paragraphs)
          .map((p) => p.textContent?.trim())
          .filter(Boolean);

        // 언론보도 요약 2~3번째 텍스르를 description 으로 사용
        let descriptionData = texts[1] ?? "";
        if (texts.length > 2) {
          descriptionData = (texts[1] ?? "") + (texts[2] ?? "");
        }

        if (isNew) {
          const createData = defaultBoardComponentHook.createValidate(
            BoardType.MEDIA_NEWS
          );
          await CreateBoardMediaNews({
            ...createData,
            description: descriptionData,
            metaTitle: createData.title,
            metaDescription: descriptionData,
            metaKeywords: createData.hashTags.join(", "),
            boardContents: contents.data,
            thumbnail: createData.thumbnail?.file,
          } as BoardMediaNewsSave);
        } else {
          const updateData = defaultBoardComponentHook.updateValidate(
            initData.id,
            BoardType.MEDIA_NEWS
          );
          if (updateData) {
            await UpdateBoardMediaNews(initData.id, {
              ...updateData,
              description: descriptionData,
              metaTitle: updateData.title,
              metaDescription: descriptionData,
              metaKeywords: updateData.hashTags.join(", "),
              boardContents: contents.data,
              thumbnail: updateData.thumbnail?.file,
            } as BoardMediaNewsSave);
          }
        }
        router.push("./");
      } catch (error: unknown) {
        const actionLabel = isNew ? "등록 실패" : "업데이트 실패";
        if (error instanceof Error) {
          try {
            const parsed = JSON.parse(error.message);
            const firstMsg =
              parsed?.[0]?.message ?? "알 수 없는 오류가 발생했습니다.";
            handleMessage.alert(firstMsg);
          } catch {
            handleMessage.alert("오류 메시지를 파싱할 수 없습니다.");
          }
        }
        // 그 외 알 수 없는 에러
        else {
          handleMessage.alert(
            `${actionLabel}: 알 수 없는 오류가 발생했습니다.`
          );
        }
      }
    });
  }, [initData, mediaNewsHook, defaultBoardComponentHook]);

  return (
    <div>
      <h1 className={`text-heading1`}>언론보도 등록/수정</h1>
      <br />
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      <br />
      <br />
      <h2 className={`text-heading2`}>내용</h2>
      <br />
      <MediaNewsContents {...mediaNewsHook} />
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

export default MediaNewsSaveComponent;
