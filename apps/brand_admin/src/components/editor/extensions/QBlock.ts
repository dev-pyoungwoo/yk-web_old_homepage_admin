import { Command, mergeAttributes, Node } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    qBlock: {
      insertQBlock: () => ReturnType;
      deleteQBlock: () => ReturnType;
    };
  }
}

export const QBlock = Node.create({
  name: "qBlock",
  group: "block",
  content: "qTitle qBody+",
  defining: true,

  parseHTML() {
    return [{ tag: 'section[data-type="q-block"]', priority: 1000 }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "section",
      mergeAttributes(HTMLAttributes, {
        "data-type": "q-block",
        class: "q-block",
        style: "position:relative;margin:2.4rem 0 2.4rem 2rem;",
      }),
      0,
    ];
  },

  addCommands() {
    return {
      insertQBlock:
        (): Command =>
        ({ state, commands }) => {
          // 현재 선택된 노드가 qTitle인 경우 삽입하지 않음
          const { $from } = state.selection;
          const currentNode = $from.node();

          if (currentNode.type.name === "qTitle")
            return commands.deleteQBlock();

          if (currentNode.type.name === "qBlock") return false;

          return commands.insertContent([
            {
              type: "qBlock",
              content: [{ type: "qTitle" }, { type: "qBody" }],
            },
          ]);
        },

      deleteQBlock:
        (): Command =>
        ({ state, dispatch }) => {
          const { $from } = state.selection;
          const currentNode = $from.node();

          // qTitle이나 qBody 내부에 있을 경우 부모 qBlock을 찾아서 삭제
          if (
            currentNode.type.name === "qTitle" ||
            currentNode.type.name === "qBody"
          ) {
            let depth = $from.depth;
            while (depth > 0) {
              const node = $from.node(depth);
              if (node.type.name === "qBlock") {
                if (dispatch) {
                  const from = $from.before(depth);
                  const to = $from.after(depth);
                  state.tr.delete(from, to).scrollIntoView();
                }
                return true;
              }
              depth--;
            }
          }
          return false;
        },
    };
  },
});

export const QTitle = Node.create({
  name: "qTitle",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [
      {
        tag: 'div[data-type="q-title"]',
        contentElement: "[data-q-content]",
        priority: 1000,
        context: "qBlock/", // qBlock 안에서만 매칭
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "q-title",
        style:
          "font-size:2rem;line-height:1.6;font-weight:600;color:#102169;margin:0;display:flex;gap:1rem",
      }),
      [
        "span",
        {
          "data-q-label": "1",
          style:
            "display:flex;font-weight:600;font-size:2rem;line-height:1.3;color:#1D234E; align-items:center;",
        },
        "Q.",
      ],
      ["span", { "data-q-content": "1", style: "" }, 0],
    ];
  },
});

export const QBody = Node.create({
  name: "qBody",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    return [
      {
        tag: 'p[data-type="q-body"]',
        priority: 1000,
        context: "qBlock/", // qBlock 안에서만 매칭
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "p",
      mergeAttributes(HTMLAttributes, {
        "data-type": "q-body",
        style:
          "font-size:1.6rem;line-height:1.9;color:#212529;margin:0 0 0 4rem;",
      }),
      0,
    ];
  },
});
