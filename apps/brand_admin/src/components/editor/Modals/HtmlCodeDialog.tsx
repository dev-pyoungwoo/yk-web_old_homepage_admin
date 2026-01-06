"use client";

import { useEffect, useState } from "react";
import type { Editor } from "@tiptap/core";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InfoButton } from "@/components/buttons";

interface HtmlCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editor: Editor | null;
  textStyle: string;
}

export default function HtmlCodeDialog({
  open,
  onOpenChange,
  editor,
  textStyle,
}: HtmlCodeDialogProps) {
  const [htmlCode, setHtmlCode] = useState("");

  // 모달이 열릴 때 현재 에디터 HTML 가져오기
  useEffect(() => {
    if (open && editor) {
      setHtmlCode(editor.getHTML());
    }
  }, [open, editor]);

  // HTML 코드 적용하기
  const applyHtml = () => {
    if (editor && htmlCode.trim()) {
      try {
        // DOMParser 사용하여 HTML 파싱
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlCode, "text/html");

        editor.commands.setContent(doc.body.innerHTML, {
          preserveWhitespace: true,
          preserveStyle: true,
          parseOptions: {
            preserveWhitespace: true,
            preserveStyle: true,
            preserveAll: true,
          },
        } as unknown as boolean);

        onOpenChange(false);
      } catch (error) {
        console.error("HTML 파싱 오류:", error);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`sm:max-w-[60rem] ${textStyle}`}>
        <DialogHeader>
          <DialogTitle className={`${textStyle}`}>HTML 코드 보기</DialogTitle>
        </DialogHeader>

        <textarea
          className="w-full h-80 font-mono p-3 border border-gray-300 rounded text-body4-regular"
          value={htmlCode}
          onChange={(e) => setHtmlCode(e.target.value)}
          placeholder="HTML 코드를 수정하세요..."
        />

        <DialogFooter>
          <InfoButton title={`적용하기`} onClick={applyHtml} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
