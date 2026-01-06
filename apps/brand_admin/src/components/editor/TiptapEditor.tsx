"use client";

import { useState } from "react";
import { EditorContent } from "@tiptap/react";

import { useTiptapEditor } from "@/components/editor/hooks/useTiptapEditor";
import { useResizableHeight } from "@/components/editor/hooks/useResizableHeight";
import { useColorPickers } from "@/components/editor/hooks/useColorPickers";

import Toolbar from "@/components/editor/Toolbar";
import HtmlCodeDialog from "@/components/editor/Modals/HtmlCodeDialog";
import ImageInsertDialog from "@/components/editor/Modals/ImageInsertDialog";
import YoutubeInsertDialog from "@/components/editor/Modals/YoutubeInsertDialog";

import type { TiptapEditorProps } from "@/components/editor/type/types";

/**
 * Tailwind 클래스 재사용을 위한 텍스트 스타일링 모음.
 * (기존 코드 호환성을 위해 그대로 노출)
 */
const textStylingClasses = "sm:!text-body6-regular lg:!text-body3-regular";

export default function TiptapEditor({
  defaultValue,
  onChange,
  height: initialHeight = 100,
  className,
}: TiptapEditorProps) {
  /* -------------------------------------------------------------------------
   * 1) 에디터 인스턴스 & 훅 초기화
   * -----------------------------------------------------------------------*/
  const editor = useTiptapEditor({ defaultValue, onChange });
  const { height, resizeRef } = useResizableHeight(initialHeight);
  const color = useColorPickers(editor);

  /* -------------------------------------------------------------------------
   * 2) 모달 다이얼로그 오픈 상태 관리
   * -----------------------------------------------------------------------*/
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [htmlCodeOpen, setHtmlCodeOpen] = useState(false);

  /* -------------------------------------------------------------------------
   * 3) 렌더링
   * -----------------------------------------------------------------------*/
  return (
    <div
      id={"editor_mg"}
      className={`space-y-4 p-4 rounded-md border border-solid border-gray-300 bg-white ${className ?? ""}`}>
      {/* ─────────── Toolbar ─────────── */}
      <Toolbar
        editor={editor}
        color={color}
        onOpenYoutube={() => setYoutubeOpen(true)}
        onOpenImage={() => setImageOpen(true)}
        onOpenHtmlCode={() => setHtmlCodeOpen(true)}
        textStylingClasses={textStylingClasses}
      />

      {/* ─────────── Editor & Resizer ─────────── */}
      <div
        className="relative rounded cursor-text border border-solid border-gray-200 "
        style={{ height }}
        onClick={() => editor?.chain().focus().run()}>
        {/*스크롤 가능한 콘텐츠*/}
        <div className="relative z-1 h-full bg-gray-50">
          <div className="h-full overflow-auto">
            <EditorContent
              editor={editor}
              className="ProseMirror max-w-[100rem] min-h-full mx-auto text-[1.8rem] leading-[1.75] bg-white overflow-x-auto"
            />
          </div>
        </div>

        {/*  하단 드래그 핸들 */}
        <div
          ref={resizeRef}
          className="absolute bottom-0 left-0 right-0 h-3 bg-gray-100 cursor-ns-resize flex items-center justify-center z-2"
          style={{ borderTop: "1px solid #e5e7eb" }}>
          <div className="w-16 h-1 bg-gray-300 rounded-full" />
        </div>
      </div>

      <ImageInsertDialog
        open={imageOpen}
        onOpenChange={setImageOpen}
        editor={editor}
        textStyle={textStylingClasses}
      />

      <YoutubeInsertDialog
        open={youtubeOpen}
        onOpenChange={setYoutubeOpen}
        editor={editor}
        textStyle={textStylingClasses}
      />

      {/* HTML 코드 다이얼로그 */}
      <HtmlCodeDialog
        open={htmlCodeOpen}
        onOpenChange={setHtmlCodeOpen}
        editor={editor}
        textStyle={textStylingClasses}
      />
    </div>
  );
}
