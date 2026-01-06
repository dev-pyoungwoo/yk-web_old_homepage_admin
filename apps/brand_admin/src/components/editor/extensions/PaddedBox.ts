import { Command, mergeAttributes, Node } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    paddedBox: {
      /** 현재 선택 영역을 PaddedBox로 감싸기 */
      setPaddedBox: () => ReturnType;
      /** PaddedBox 해제 */
      unsetPaddedBox: () => ReturnType;
    };
  }
}

export const PaddedBox = Node.create({
  name: "paddedBox",
  group: "block",
  content: "block+",
  defining: true,

  parseHTML() {
    return [{ tag: 'div[data-type="padded-box"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "padded-box",
        style:
          "padding:5% 10%;border:1px solid #E5E7EB;border-radius:8px;background:#fff;",
      }),
      0,
    ];
  },

  addCommands() {
    return {
      setPaddedBox:
        (): Command =>
        ({ commands }) =>
          commands.wrapIn(this.name),

      unsetPaddedBox:
        (): Command =>
        ({ commands }) =>
          commands.lift(this.name),
    };
  },
});
