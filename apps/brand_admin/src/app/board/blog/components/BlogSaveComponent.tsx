"use client";

import DefaultBoardComponent, {
  useDefaultBoardComponentHook,
} from "@/app/board/components/DefaultBoardComponent";
import React, { useCallback } from "react";
import { BoardMediaNewsResponse } from "@/app/api/service/boardMediaNewsApi";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import { useMessageStore } from "@/store/MessageStore";
import { useRouter } from "next/navigation";
import { BoardType } from "@/app/api/apiEnums";
import {
  BoardBlogSave,
  CreateBoardBlog,
  UpdateBoardBlog,
} from "@/app/api/service/boardBlogApi";

type MedeaNewsSaveComponentProps = {
  initData: BoardMediaNewsResponse;
};

const BlogSaveComponent = ({ initData }: MedeaNewsSaveComponentProps) => {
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
    BoardType.BLOG
  );

  // 저장 Handler
  const handleSave = useCallback(async () => {
    handleMessage.confirm("저장하시겠습니까?", async () => {
      // 콜백을 async로 변경`
      const isNew = initData.id === undefined || initData.id === null;
      try {
        if (isNew) {
          const createData = defaultBoardComponentHook.createValidate(
            BoardType.BLOG
          );
          const payload = buildBlogPayload(createData);
          await CreateBoardBlog(payload as BoardBlogSave);
        } else {
          const updateData = defaultBoardComponentHook.updateValidate(
            initData.id,
            BoardType.BLOG
          );
          if (updateData) {
            const payload = buildBlogPayload(updateData);
            await UpdateBoardBlog(initData.id, payload as BoardBlogSave);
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
  }, [initData, defaultBoardComponentHook]);

  return (
    <div>
      <h1 className={`text-heading1`}>법률 블로그 등록/수정</h1>
      <br />
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      <br />
      <br />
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

export default BlogSaveComponent;

/* 내용으로 description 생성 */
function extractDescriptionFromHtml(html?: string): string {
  if (!html) return "";
  const container = document.createElement("div");
  container.innerHTML = html ?? "";

  const texts = Array.from(container.querySelectorAll("p"))
    .map((p) => p.textContent?.trim() ?? "")
    .filter(Boolean);

  // 1개라면 첫 문단만, 2개 이상이면 앞 2개를 붙여서 사용(공백 미삽입)
  return texts.length > 1
    ? (texts[0] ?? "") + (texts[1] ?? "")
    : (texts[0] ?? "");
}

/* payload 생성 */
function buildBlogPayload<
  T extends {
    title?: string;
    content?: string;
    hashTags?: string[];
    thumbnail?: { file?: File };
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
  },
>(data: T) {
  const description = extractDescriptionFromHtml(data.content);

  return {
    ...data,
    description,
    metaTitle: data.metaTitle || data.title,
    metaDescription: data.metaDescription || description,
    metaKeywords: data.metaKeywords || (data.hashTags ?? []).join(", "),
    thumbnail: data.thumbnail?.file,
  } as const;
}
