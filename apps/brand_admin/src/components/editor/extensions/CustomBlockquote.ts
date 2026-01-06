import { Blockquote } from "@tiptap/extension-blockquote";

export const CustomBlockquote = Blockquote.extend({
  renderHTML({ HTMLAttributes }) {
    return [
      "blockquote",
      {
        ...HTMLAttributes,
        style:
          "border-left: 4px solid #ccc; padding-left: 1rem; color: #555; font-style: italic;",
      },
      0,
    ];
  },
});
