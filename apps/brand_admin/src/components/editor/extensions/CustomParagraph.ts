import { Paragraph } from "@tiptap/extension-paragraph";
import { mergeAttributes } from "@tiptap/core";

export const CustomParagraph = Paragraph.extend({
  renderHTML({ HTMLAttributes }) {
    return [
      "p",
      mergeAttributes(HTMLAttributes, {
        style: `${HTMLAttributes.style ? `${HTMLAttributes.style};` : ""} font-size:1.8rem; margin:0;`,
      }),
      0,
    ];
  },
});
