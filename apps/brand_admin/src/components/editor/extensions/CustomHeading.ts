import { Heading } from "@tiptap/extension-heading";
import { mergeAttributes } from "@tiptap/core";

export const CustomHeading = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      level: {
        default: 2,
        rendered: true,
      },
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("id"),
        renderHTML: (attributes) => ({
          id:
            attributes.id ||
            `heading-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        }),
      },
    };
  },

  renderHTML({ node, HTMLAttributes }) {
    const level = node.attrs.level;
    const fontSize =
      level === 1
        ? "4rem"
        : level === 2
          ? "2.4rem"
          : level === 3
            ? "2.2rem"
            : level === 4
              ? "2rem"
              : "inherit";

    // id 속성이 없는 경우에만 새로 생성
    const id =
      HTMLAttributes.id ||
      node.attrs.id ||
      `heading-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    return [
      `h${level}`,
      mergeAttributes(HTMLAttributes, {
        id,
        style: `${HTMLAttributes.style ? `${HTMLAttributes.style};` : ""} font-size:${fontSize}; font-weight:bold; margin:0;`,
      }),
      0,
    ];
  },
});
