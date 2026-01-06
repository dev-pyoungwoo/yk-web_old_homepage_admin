import HorizontalRule from "@tiptap/extension-horizontal-rule";
import { mergeAttributes } from "@tiptap/core";
import { TextSelection } from "prosemirror-state";

export const CustomHorizontal = HorizontalRule.extend({
  renderHTML() {
    return [
      "hr",
      mergeAttributes(this.options.HTMLAttributes, {
        style: `
          border: none;
          height: 0.1rem;
          background-color: #C9CACC;
          margin: 8rem auto;
          width: 30rem;
        `,
      }),
    ];
  },

  addCommands() {
    return {
      setHorizontalRule:
        () =>
        ({ chain }) => {
          return chain()
            .insertContent({ type: this.name })
            .command(({ tr, dispatch }) => {
              if (dispatch) {
                // 구분선 삽입 후 새로운 단락 추가
                const pos = tr.selection.from;
                tr.insert(pos, this.editor.schema.nodes.paragraph.create());
                tr.setSelection(TextSelection.create(tr.doc, pos));
              }
              return true;
            })
            .run();
        },
    };
  },
});
