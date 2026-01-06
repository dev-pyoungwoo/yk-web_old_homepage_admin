// src/components/editor/extensions/Callout.ts
import { Node, mergeAttributes } from "@tiptap/core";
import { RawCommands } from "@tiptap/react";

export type CalloutVariant = "info" | "success" | "warning" | "danger" | "note";

const variantStyle: Record<
  CalloutVariant,
  { bg: string; border: string; icon: string }
> = {
  info: { bg: "#f7fbff", border: "#2934CF", icon: "💡" },
  success: { bg: "#f0fdf4", border: "#22c55e", icon: "✅" },
  warning: { bg: "#fffbeb", border: "#f59e0b", icon: "⚠️" },
  danger: { bg: "#fef2f2", border: "#ef4444", icon: "⛔" },
  note: { bg: "#f8fafc", border: "#64748b", icon: "📝" },
};

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    callout: {
      /**
       * Toggle a callout
       */
      toggleCallout: (attrs?: {
        variant?: CalloutVariant;
        icon?: string;
      }) => ReturnType;
      /**
       * Remove callout
       */
      unsetCallout: () => ReturnType;
      /**
       * Update callout attributes
       */
      updateCallout: (
        attrs: Partial<{
          variant: CalloutVariant;
          icon: string;
        }>
      ) => ReturnType;
    };
  }
}

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+", // 여러 블록 허용
  draggable: true,
  defining: true,

  addAttributes() {
    return {
      variant: {
        default: "info" as CalloutVariant,
        parseHTML: (el) =>
          (el.getAttribute("data-variant") as CalloutVariant) ?? "info",
        renderHTML: (attrs) => ({
          "data-variant": attrs.variant,
        }),
      },
      title: {
        // 제목 속성 추가
        default: null,
        parseHTML: (el) => el.getAttribute("data-title"),
        renderHTML: (attrs) =>
          attrs.title ? { "data-title": attrs.title } : {},
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    const variant = (HTMLAttributes.variant || "info") as CalloutVariant;
    const title = HTMLAttributes.title;

    // 스타일 수정
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "callout",
        style: `
          border-left: 0.8rem solid ${variantStyle[variant].border};
          background: ${variantStyle[variant].bg};
          border-radius: 0.5rem;
          padding: 2% 5%;
          margin: 0;
        `,
      }),
      ...(title
        ? [
            [
              "div",
              {
                style: "font-weight: 700; margin-bottom: 6px;",
              },
              title,
            ],
          ]
        : []),
      ["div", { class: "callout__content" }, 0],
    ];
  },

  addCommands() {
    return {
      toggleCallout:
        (attrs?: { variant?: CalloutVariant; title?: string }) =>
        ({ chain }) => {
          return chain().toggleWrap(this.name, attrs).run();
        },

      unsetCallout:
        () =>
        ({ chain }) =>
          chain().lift(this.name).run(),

      updateCallout:
        (attrs: Partial<{ variant: CalloutVariant; title: string }>) =>
        ({ chain }) =>
          chain().updateAttributes(this.name, attrs).run(),
    } as Partial<RawCommands>;
  },
});

export default Callout;
