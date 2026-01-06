"use client";

import React, { useCallback } from "react";
import { Editor } from "@tiptap/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/inputs";
import { Code, RotateCcw, RotateCw, Video } from "lucide-react";
import {
  blockTypes,
  defaultColors,
  fontSizes,
} from "@/components/editor/editorOptions";
import { HexColorPicker } from "react-colorful";
import { useFontSize } from "@/components/editor/hooks/useFontSize";

interface ColorController {
  textColor: string;
  bgColor: string;
  active: "text" | "bg" | null;
  toggle: (target: "text" | "bg") => void;
  apply: (type: "text" | "bg", color: string) => void;
}

interface ToolbarProps {
  editor: Editor | null;
  color: ColorController;
  onOpenYoutube: () => void;
  onOpenImage: () => void;
  onOpenHtmlCode: () => void;
  textStylingClasses?: string;
}

export default function Toolbar({
  editor,
  color,
  onOpenYoutube,
  onOpenImage,
  onOpenHtmlCode,
  textStylingClasses = "",
}: ToolbarProps) {
  /* ─────────── table helpers ─────────── */
  const insertTable = () =>
    editor
      ?.chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();
  const addRow = () => editor?.chain().focus().addRowAfter().run();
  const addCol = () => editor?.chain().focus().addColumnAfter().run();
  const deleteRow = () => editor?.chain().focus().deleteRow().run();
  const deleteColumn = () => editor?.chain().focus().deleteColumn().run();
  const mergeCells = () => editor?.chain().focus().mergeCells().run();
  const splitCell = () => editor?.chain().focus().splitCell().run();
  const deleteTable = () => editor?.chain().focus().deleteTable().run();
  const toggleHeaderRow = () => editor?.commands.toggleHeaderRow();
  const toggleHeaderColumn = () => editor?.commands.toggleHeaderColumn();

  // 현재 폰트 사이즈와 노드 타입 가져오기
  const { currentFontSize, currentNodeType } = useFontSize(editor);

  /* ─────────── link toggle ─────────── */
  const toggleLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href;
    if (prev) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      let url = window.prompt("링크를 입력하세요:") || "";
      if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
      if (url)
        editor
          .chain()
          .focus()
          .extendMarkRange("link")
          .setLink({ href: url })
          .run();
    }
  };

  /* ─────────── font size change ─────────── */
  const onFontSizeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      editor
        ?.chain()
        .focus()
        .setMark("textStyle", { fontSize: e.target.value })
        .run();
    },
    [editor]
  );

  /* ─────────── block type change ─────────── */
  const onBlockTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    switch (e.target.value) {
      case "paragraph":
        chain.setParagraph().run();
        break;
      case "heading-1":
        chain.setHeading({ level: 2 }).run();
        break;
      case "heading-2":
        chain.setHeading({ level: 3 }).run();
        break;
      case "heading-3":
        chain.setHeading({ level: 4 }).run();
        break;
      case "code":
        chain.setCodeBlock().run();
        break;
    }
  };

  const ColorGrid = ({ type }: { type: "text" | "bg" }) => (
    <div className="grid grid-cols-6 gap-2 w-full place-items-center pb-[2rem]">
      {type === "bg" && (
        <button
          type={"button"}
          className="w-6 h-6 border flex items-center justify-center bg-white"
          onClick={() => color.apply("bg", "transparent")}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z"
              fill="#888"
            />
          </svg>
        </button>
      )}
      {defaultColors.map((c) => (
        <button
          type={"button"}
          key={c}
          className="w-6 h-6 border"
          style={{ backgroundColor: c }}
          onClick={() => color.apply(type, c)}
        />
      ))}
    </div>
  );

  // 콜아웃 관련 핸들러
  const toggleCallout = useCallback(() => {
    if (!editor) return;

    if (editor.isActive("callout")) {
      editor.chain().focus().unsetCallout().run();
    } else {
      editor
        .chain()
        .focus()
        .toggleCallout({
          variant: "info",
        })
        .run();
    }
  }, [editor]);

  const togglePaddedBox = useCallback(() => {
    if (!editor) return;
    editor.commands.setPaddedBox();
  }, [editor]);

  const toggleHeadingTOCBlock = useCallback(() => {
    if (!editor) return;
    editor.commands.insertTOC();
  }, [editor]);

  return (
    <div className={`flex flex-col  border-b border-b-gray-300 border-solid`}>
      <div className="flex flex-wrap pb-3 gap-1 items-start">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().undo().run()}>
              <RotateCcw className="!w-8 !h-8" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            되돌리기
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().redo().run()}>
              <RotateCw className="!w-8 !h-8" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            다시 실행
          </TooltipContent>
        </Tooltip>

        {/* Bold / Italic / Underline */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().toggleBold().run()}>
              <span className={`text-lg font-bold ${textStylingClasses}`}>
                B
              </span>
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>굵게</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().toggleItalic().run()}>
              <span className={`text-lg italic ${textStylingClasses}`}>I</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>기울임</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().toggleUnderline().run()}>
              <span className={`text-lg underline ${textStylingClasses}`}>
                U
              </span>
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>밑줄</TooltipContent>
        </Tooltip>

        {/* Blockquote / Lists */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().toggleBlockquote().run()}>
              인용
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            인용구 토글
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().toggleBulletList().run()}>
              ● 목록
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            점 목록
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}>
              1. 목록
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            숫자 목록
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().insertQBlock().run()}>
              Q 블록
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>Q 블록</TooltipContent>
        </Tooltip>

        {/* Alignment */}
        {(["left", "center", "right"] as const).map((dir) => (
          <Tooltip key={dir}>
            <TooltipTrigger asChild>
              <Button
                type={"button"}
                variant="outline"
                size="xxl"
                onClick={() => editor?.chain().focus().setTextAlign(dir).run()}>
                {dir === "left" ? "좌측" : dir === "center" ? "가운데" : "우측"}{" "}
                정렬
              </Button>
            </TooltipTrigger>
            <TooltipContent className={textStylingClasses}>
              {dir === "left" ? "좌측" : dir === "center" ? "가운데" : "우측"}{" "}
              정렬
            </TooltipContent>
          </Tooltip>
        ))}

        {/* Link / Youtube / Image */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={toggleLink}>
              링크
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            링크 추가/제거
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={onOpenYoutube}>
              <Video className="!w-10 !h-10" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            유튜브 삽입
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={onOpenImage}>
              {/*<ImagePlus className="w-5 h-5 mr-1" />*/}
              이미지 삽입
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            이미지 삽입
          </TooltipContent>
        </Tooltip>

        {/* Horizontal rule */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={() => editor?.chain().focus().setHorizontalRule().run()}>
              구분선
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            구분선 삽입
          </TooltipContent>
        </Tooltip>

        {/* Color Pickers */}
        {/* 텍스트 색상 */}
        <Popover open={color.active === "text"} modal={false}>
          <Tooltip
            delayDuration={250}
            open={color.active === "bg" ? false : undefined}>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  type={"button"}
                  variant="outline"
                  size="xxl"
                  onClick={() => color.toggle("text")}>
                  A
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent className={textStylingClasses}>
              폰트 색상
            </TooltipContent>
          </Tooltip>
          <PopoverContent
            align="start"
            sideOffset={8}
            className="w-[256px] p-3 space-y-2 z-50 shadow-xl border flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}>
            {ColorGrid({ type: "text" })}
            <HexColorPicker
              color={color.textColor}
              onChange={(c) => color.apply("text", c)}
            />
            <div className="text-right pt-2 w-full flex justify-end">
              <Button
                type={"button"}
                variant="outline"
                size="xxl"
                onClick={() => color.toggle("text")}>
                확인
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* 배경 색상 */}
        <Popover open={color.active === "bg"} modal={false}>
          <Tooltip
            delayDuration={250}
            open={color.active === "bg" ? false : undefined}>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="xxl"
                  aria-label="배경색 선택"
                  onClick={() => color.toggle("bg")}>
                  A
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent className={textStylingClasses}>
              폰트 배경 색상
            </TooltipContent>
          </Tooltip>

          <PopoverContent
            align="start"
            sideOffset={8}
            className="w-[256px] p-3 space-y-2 z-50 shadow-xl border flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}>
            {ColorGrid({ type: "bg" })}
            <HexColorPicker
              color={color.bgColor}
              onChange={(c) => color.apply("bg", c)}
            />
            <div className="text-right pt-2 w-full flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="xxl"
                onClick={() => color.toggle("bg")}>
                확인
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* 폰트 사이즈 & 문단 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Select
              items={fontSizes}
              className={`w-[15rem] ${textStylingClasses}`}
              value={currentNodeType === "paragraph" ? currentFontSize : ""}
              onChange={onFontSizeChange}
            />
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            폰트 사이즈
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Select
              className={`w-[15rem] ${textStylingClasses}`}
              items={blockTypes}
              value={currentNodeType}
              onChange={onBlockTypeChange}
            />
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>문단</TooltipContent>
        </Tooltip>

        {/* HTML 변환기 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size={"xxl"} onClick={onOpenHtmlCode}>
              <Code className="!w-8 !h-8" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            <p>HTML 코드 보기</p>
          </TooltipContent>
        </Tooltip>
        {/* 콜아웃 버튼 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant={"outline"}
              size="xxl"
              onClick={toggleCallout}
              className="flex items-center gap-1">
              <span>콜아웃</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            콜아웃 삽입/제거
          </TooltipContent>
        </Tooltip>

        {/* 텍스트박스 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant={"outline"}
              size="xxl"
              onClick={togglePaddedBox}
              className="flex items-center gap-1">
              <span>글상자</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            글상자 삽입/제거
          </TooltipContent>
        </Tooltip>

        {/* TODO : 모바일에서 사이즈 문제가 있어 에디터 인라인 스타일 모두 제거 후 CLASS 로만 운용될 때 부터 사용하는 것이 좋아보임  */}
        {/* 목차 */}
        {/*<Tooltip>*/}
        {/*  <TooltipTrigger asChild>*/}
        {/*    <Button*/}
        {/*      type="button"*/}
        {/*      variant={"outline"}*/}
        {/*      size="xxl"*/}
        {/*      onClick={toggleHeadingTOCBlock}*/}
        {/*      className="flex items-center gap-1">*/}
        {/*      <span>목차</span>*/}
        {/*    </Button>*/}
        {/*  </TooltipTrigger>*/}
        {/*  <TooltipContent className={textStylingClasses}>*/}
        {/*    목차 삽입/제거*/}
        {/*  </TooltipContent>*/}
        {/*</Tooltip>*/}
      </div>
      <div className="flex flex-wrap pb-3 gap-1 items-start">
        {/* Table buttons */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={insertTable}>
              표 삽입
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            표 삽입
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={addRow}>
              행 추가
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            행 추가
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={addCol}>
              열 추가
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            열 추가
          </TooltipContent>
        </Tooltip>

        {/* 행 / 열 삭제 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={deleteRow}>
              행 삭제
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            행 삭제
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={deleteColumn}>
              열 삭제
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            열 삭제
          </TooltipContent>
        </Tooltip>

        {/* 병합 / 분리 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={mergeCells}>
              병합
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>병합</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={splitCell}>
              분할
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>분할</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={toggleHeaderRow}>
              행 헤더 토글
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            행 헤더 토글
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={toggleHeaderColumn}>
              열 헤더 토글
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            열 헤더 토글
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type={"button"}
              variant="outline"
              size="xxl"
              onClick={deleteTable}>
              표 삭제
            </Button>
          </TooltipTrigger>
          <TooltipContent className={textStylingClasses}>
            표 삭제
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
