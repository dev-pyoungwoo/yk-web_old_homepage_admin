"use client";

import DefaultBoardComponent, {
  useDefaultBoardComponentHook,
} from "@/app/board/components/DefaultBoardComponent";
import React, { Fragment, useCallback, useEffect, useState } from "react";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import { useMessageStore } from "@/store/MessageStore";
import { useRouter } from "next/navigation";
import { BoardType } from "@/app/api/apiEnums";
import {
  BoardLegalInfoResponse,
  BoardLegalInfoSave,
  CreateLegalInfo,
  LegalInfoContent,
  UpdateLegalInfo,
} from "@/app/api/service/boardLegalInfoApi";
import { LabelFieldBox } from "@/components/box";
import { Input } from "@/components/inputs";
import TiptapEditor from "@/components/editor/TiptapEditor";
import {
  flattenLegalInfoContent,
  parseLegalInfoContents,
} from "@/app/board/legal-info/hooks/useLegalInfo";

type LegalInformationSaveComponentProps = {
  initData: BoardLegalInfoResponse;
};

export const editorSize: string = "w-[100%]";
export const editorContainerStyle = {
  contentsClassName: "max-w-[90%]",
};

const BlogSaveComponent = ({
  initData,
}: LegalInformationSaveComponentProps) => {
  const router = useRouter();
  const { actions: handleMessage } = useMessageStore();
  const [editorKey, setEditorKey] = useState(0);

  // 법률 정보 콘텐츠 상태 관리
  const [legalContents, setLegalContents] = useState<LegalInfoContent[]>([
    {
      contentTitle: "",
      contentSub: [
        {
          title: "",
          content: "",
        },
      ],
    },
  ]);

  const defaultBoardComponentHook = useDefaultBoardComponentHook(
    {
      ...initData,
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
    BoardType.LEGAL_INFO
  );

  // initData의 contents가 있을 때 초기값 설정
  useEffect(() => {
    if (initData?.contents) {
      try {
        // contents가 문자열인 경우 JSON 파싱
        const parsedContents =
          typeof initData.contents === "string"
            ? JSON.parse(initData.contents)
            : initData.contents;

        const parsedLegalContents = parseLegalInfoContents(parsedContents);
        setLegalContents(parsedLegalContents);

        // 에디터 재렌더링을 위해 키를 변경
        setEditorKey((prev) => prev + 1);
      } catch (error) {
        console.error("Contents 파싱 실패:", error);
        // 파싱 실패 시 기본값 유지
      }
    }
  }, [initData?.contents]);

  // 콘텐츠 추가 핸들러
  const handleAddMainContent = useCallback(() => {
    setLegalContents((prev) => [
      ...prev,
      {
        contentTitle: "",
        contentSub: [
          {
            title: "",
            content: "",
          },
        ],
      },
    ]);
  }, []);

  // 콘텐츠 삭제 핸들러
  const handleDeleteMainContent = useCallback((index: number) => {
    setLegalContents((prev) => {
      if (prev.length <= 1) {
        return [
          {
            contentTitle: "",
            contentSub: [
              {
                title: "",
                content: "",
              },
            ],
          },
        ];
      }
      return prev.filter((_, idx) => idx !== index);
    });
  }, []);

  // 서브 콘텐츠 추가 핸들러
  const handleAddSubContent = useCallback((mainIndex: number) => {
    setLegalContents((prev) =>
      prev.map((item, idx) => {
        if (idx === mainIndex) {
          return {
            ...item,
            contentSub: [
              ...item.contentSub,
              {
                title: "",
                content: "",
              },
            ],
          };
        }
        return item;
      })
    );
  }, []);

  // 서브 콘텐츠 삭제 핸들러
  const handleDeleteSubContent = useCallback(
    (mainIndex: number, subIndex: number) => {
      setLegalContents((prev) =>
        prev.map((item, idx) => {
          if (idx === mainIndex) {
            const updatedContentSub = item.contentSub.filter(
              (_, subIdx) => subIdx !== subIndex
            );
            return {
              ...item,
              contentSub:
                updatedContentSub.length > 0
                  ? updatedContentSub
                  : [{ title: "", content: "" }],
            };
          }
          return item;
        })
      );
    },
    []
  );

  // 메인 콘텐츠 제목 변경 핸들러
  const handleMainContentTitleChange = useCallback(
    (index: number, value: string) => {
      setLegalContents((prev) =>
        prev.map((item, idx) => {
          if (idx === index) {
            return { ...item, contentTitle: value };
          }
          return item;
        })
      );
    },
    []
  );

  // 서브 콘텐츠 변경 핸들러
  const handleSubContentChange = useCallback(
    (
      mainIndex: number,
      subIndex: number,
      field: "title" | "content",
      value: string
    ) => {
      setLegalContents((prev) =>
        prev.map((item, idx) => {
          if (idx === mainIndex) {
            const updatedContentSub = item.contentSub.map((subItem, subIdx) => {
              if (subIdx === subIndex) {
                return { ...subItem, [field]: value };
              }
              return subItem;
            });
            return { ...item, contentSub: updatedContentSub };
          }
          return item;
        })
      );
    },
    []
  );

  // 저장 Handler
  const handleSave = useCallback(async () => {
    handleMessage.confirm("저장하시겠습니까?", async () => {
      // 콜백을 async로 변경`
      const isNew = initData.id === undefined || initData.id === null;

      const legalInfoContents = flattenLegalInfoContent(legalContents);

      /* description 임의 등록(콘텐츠 내용 사용) */
      const description = extractDescriptionFromHtml(
        legalContents[0]?.contentSub[0]?.content || ""
      );

      try {
        if (isNew) {
          const createData = defaultBoardComponentHook.createValidate(
            BoardType.LEGAL_INFO
          );

          const payload = buildBlogPayload(createData);
          await CreateLegalInfo({
            ...payload,
            description: payload.description || description,
            metaDescription: payload.description || description,
            boardContents: legalInfoContents,
          } as BoardLegalInfoSave);
        } else {
          const updateData = defaultBoardComponentHook.updateValidate(
            initData.id,
            BoardType.LEGAL_INFO
          );
          if (updateData) {
            const payload = buildBlogPayload(updateData);
            await UpdateLegalInfo(initData.id, {
              ...payload,
              description: payload.description || description,
              metaDescription: payload.description || description,
              boardContents: legalInfoContents,
            } as BoardLegalInfoSave);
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
      <h1 className={`text-heading1`}>법률 정보 등록/수정</h1>
      <br />
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      {/* 법률 정보 콘텐츠 섹션 */}
      <section className="text-heading5 border-t border-solid border-gray-200 mt-8 pt-8">
        <h2 className="font-semibold mb-4">법률 정보 콘텐츠</h2>

        {legalContents.map((content, mainIndex) => (
          <Fragment key={mainIndex}>
            <div className="border-2 border-blue-200 rounded-lg p-6 mb-6 bg-blue-50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-blue-800">
                  메인 콘텐츠 {mainIndex + 1}
                </h3>
                <InfoButton
                  title="메인 콘텐츠 삭제"
                  variant="danger"
                  onClick={() => handleDeleteMainContent(mainIndex)}
                />
              </div>

              <LabelFieldBox title="콘텐츠 제목">
                <Input
                  value={content.contentTitle}
                  onChange={(e) =>
                    handleMainContentTitleChange(mainIndex, e.target.value)
                  }
                  placeholder="콘텐츠 제목을 입력하세요"
                />
              </LabelFieldBox>

              {/* 서브 콘텐츠들 */}
              <div className="mt-6">
                {content.contentSub.map((subContent, subIndex) => (
                  <Fragment key={`${mainIndex}-${subIndex}`}>
                    <div className="border border-gray-300 rounded-lg p-4 mb-4 bg-white">
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="font-medium text-gray-700">
                          서브 콘텐츠 {subIndex + 1}
                        </h5>
                        <InfoButton
                          title="서브 콘텐츠 삭제"
                          variant="danger"
                          size="sm"
                          onClick={() =>
                            handleDeleteSubContent(mainIndex, subIndex)
                          }
                        />
                      </div>

                      <LabelFieldBox title="서브 콘텐츠 제목">
                        <Input
                          value={subContent.title}
                          onChange={(e) =>
                            handleSubContentChange(
                              mainIndex,
                              subIndex,
                              "title",
                              e.target.value
                            )
                          }
                          placeholder="서브 콘텐츠 제목을 입력하세요"
                        />
                      </LabelFieldBox>

                      <LabelFieldBox
                        title="서브 콘텐츠 설명"
                        {...editorContainerStyle}>
                        <TiptapEditor
                          key={`${editorKey}-${mainIndex}-${subIndex}`}
                          className={editorSize}
                          defaultValue={subContent.content}
                          onChange={(value) =>
                            handleSubContentChange(
                              mainIndex,
                              subIndex,
                              "content",
                              value
                            )
                          }
                        />
                      </LabelFieldBox>
                    </div>
                  </Fragment>
                ))}

                {/* 서브 콘텐츠 추가 버튼 */}
                <div className="flex justify-end mb-4">
                  <InfoButton
                    title="서브 콘텐츠 추가"
                    variant="primary"
                    onClick={() => handleAddSubContent(mainIndex)}
                  />
                </div>
              </div>
            </div>
          </Fragment>
        ))}

        {/* 메인 콘텐츠 추가 버튼 */}
        <div className="flex justify-end mt-6">
          <PrimaryButton
            type="button"
            title="메인 콘텐츠 추가"
            onClick={handleAddMainContent}
          />
        </div>
      </section>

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
