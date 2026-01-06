import { useEditor } from "@tiptap/react";
import {
  Callout,
  CustomBlockquote,
  CustomBulletList,
  CustomHeading,
  CustomHorizontal,
  CustomListItem,
  CustomOrderedList,
  CustomParagraph,
  CustomStyleExtension,
  CustomTable,
  FontSize,
  HeadingTOCBlock,
  ImageCard,
  PaddedBox,
  QBlock,
  QBody,
  QTitle,
  ResizableImage,
} from "@/components/editor/extensions";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import HardBreak from "@tiptap/extension-hard-break";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import Youtube from "@tiptap/extension-youtube";
import TextStyle from "@tiptap/extension-text-style";

interface Props {
  defaultValue?: string;
  onChange?: (html: string) => void;
}

export const useTiptapEditor = ({ defaultValue, onChange }: Props) => {
  return useEditor({
    extensions: [
      PaddedBox,
      CustomStyleExtension,
      CustomHorizontal,
      Underline,
      TextStyle,
      FontSize,
      CustomTable,
      ResizableImage,
      ImageCard,
      CustomParagraph,
      CustomHeading,
      CustomBlockquote,
      QBlock,
      QTitle,
      QBody,
      CustomBulletList,
      CustomOrderedList,
      CustomListItem,
      HeadingTOCBlock,
      // — 기타 —
      Link.configure({
        openOnClick: true,
        HTMLAttributes: { style: "color:#2563eb;text-decoration:underline" },
      }),
      Placeholder.configure({
        placeholder: "내용을 입력하세요...",
        emptyEditorClass: "is-editor-empty",
      }),
      TextAlign.configure({
        types: ["heading", "paragraph", "image", "youtube", "table", "qBlock"],
        alignments: ["left", "center", "right", "justify"],
      }),
      StarterKit.configure({
        paragraph: false,
        heading: false,
        blockquote: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        horizontalRule: false,
      }),
      Callout,
      HardBreak.configure({ keepMarks: true }),
      Color.configure(),
      Highlight.configure({ multicolor: true }),
      Youtube.configure({ controls: true, width: 400, height: 250 }),
    ],
    content: defaultValue ?? "",
    editorProps: {
      transformPastedHTML: (html) => {
        return html; // 붙여넣기 시 HTML을 그대로 유지
      },
      attributes: {
        class:
          "w-full h-full focus:outline-none text-label2-regular leading-[1.75] prose max-w-none",
      },
    },
    onBlur: ({ editor }) => {
      let html = editor.getHTML();
      html = html
        .replace(/&lt;script&gt;.*?&lt;\/script&gt;/g, "") // script 태그 제거
        .replace(/<p[^>]*>\s*<\/p>/g, "<p>&nbsp;</p>");
      onChange?.(`<div class="text" style="line-height: 1.6;">${html}</div>`);
    },
  });
};
