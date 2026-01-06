import { Extension } from "@tiptap/core";

export const CustomStyleExtension = Extension.create({
  name: "customStyle",
  priority: 1000, // 우선순위 부여

  addGlobalAttributes() {
    return [
      {
        types: [
          "doc",
          "paragraph",
          "heading",
          // "text",
          "blockquote",
          "listItem",
          "bulletList",
          "orderedList",
          "image",
          "table",
          "tableRow",
          "tableCell",
          "tableHeader",
          "callout",
          "youtube",
          "hardBreak",
          "div",
          "span",
          "textStyle",
          "link",
        ],
        attributes: {
          rawHTML: {
            default: null,
            parseHTML: (element) => ({
              style: element.getAttribute("style"),
              class: element.getAttribute("class"),
              ...Object.fromEntries(
                Array.from(element.attributes)
                  .filter((attr) => attr.name.startsWith("data-"))
                  .map((attr) => [attr.name, attr.value])
              ),
            }),
            renderHTML: (attributes) => {
              if (!attributes.rawHTML) return {};
              return attributes.rawHTML;
            },
          },
        },
      },
    ];
  },
});
