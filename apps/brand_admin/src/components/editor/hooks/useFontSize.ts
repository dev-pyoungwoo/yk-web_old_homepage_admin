import { useState, useEffect } from "react";
import { Editor } from "@tiptap/react";

export function useFontSize(editor: Editor | null) {
  const [currentFontSize, setCurrentFontSize] = useState<string>("20px");
  const [currentNodeType, setCurrentNodeType] = useState<string>("paragraph");

  useEffect(() => {
    if (!editor) return;

    const updateFontAndNodeType = () => {
      // 노드 타입 확인
      let nodeType = "paragraph"; // 기본값

      if (editor.isActive("heading", { level: 2 })) {
        nodeType = "heading-1";
      } else if (editor.isActive("heading", { level: 3 })) {
        nodeType = "heading-2";
      } else if (editor.isActive("heading", { level: 4 })) {
        nodeType = "heading-3";
      } else if (editor.isActive("codeBlock")) {
        nodeType = "code";
      }

      setCurrentNodeType(nodeType);

      // 폰트 사이즈 확인 (현재 노드가 paragraph일 때만)
      if (nodeType === "paragraph") {
        // 1. textStyle 마크 확인
        const markFontSize = editor.getAttributes("textStyle").fontSize;

        // 2. paragraph 속성 확인
        const paragraphAttrs = editor.getAttributes("paragraph");
        const paragraphFontSize =
          paragraphAttrs.fontSize ||
          (paragraphAttrs.style &&
            paragraphAttrs.style.match(/font-size:\s*([^;]+)/)?.[1]);

        // 3. DOM에서 계산된 스타일 확인
        let computedFontSize;
        try {
          const { from } = editor.state.selection;
          const domPos = editor.view.domAtPos(from);
          if (domPos) {
            const node = domPos.node;
            const element =
              node.nodeType === Node.TEXT_NODE
                ? node.parentElement
                : (node as HTMLElement);
            if (element) {
              const paragraph = element.closest("p");
              if (paragraph) {
                computedFontSize = window.getComputedStyle(paragraph).fontSize;
              }
            }
          }
        } catch (e) {
          console.error("폰트 사이즈 계산 오류:", e);
        }

        const fontSize =
          markFontSize || paragraphFontSize || computedFontSize || "20px";
        setCurrentFontSize(fontSize);
      } else {
        // heading이나 codeBlock일 경우 기본값으로 설정
        setCurrentFontSize("20px");
      }
    };

    editor.on("selectionUpdate", updateFontAndNodeType);
    editor.on("transaction", updateFontAndNodeType);

    // 초기 설정
    updateFontAndNodeType();

    return () => {
      editor.off("selectionUpdate", updateFontAndNodeType);
      editor.off("transaction", updateFontAndNodeType);
    };
  }, [editor]);

  return { currentFontSize, currentNodeType };
}
