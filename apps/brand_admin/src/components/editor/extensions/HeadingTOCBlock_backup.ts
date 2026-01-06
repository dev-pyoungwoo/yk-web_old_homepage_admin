import { Node } from "@tiptap/core";
import { Plugin } from "prosemirror-state";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    HeadingTOCBlock: {
      insertTOC: () => ReturnType;
      deleteTOC: () => ReturnType;
    };
  }
}

export const HeadingTOCBlock = Node.create({
  name: "headingTocBlock",
  group: "block",
  atom: true,
  selectable: false,

  parseHTML() {
    return [{ tag: 'div[data-type="toc-block"]' }];
  },

  renderHTML() {
    return ["div", { "data-type": "toc-block", class: "toc-block" }];
  },

  addCommands() {
    return {
      insertTOC:
        () =>
        ({ state, dispatch }) => {
          if (dispatch) {
            const node = this.type.create();
            dispatch(state.tr.replaceSelectionWith(node));
          }
          return true;
        },
    };
  },

  addProseMirrorPlugins() {
    let lastContent = "";

    return [
      new Plugin({
        view: (editorView) => {
          const updateTOC = () => {
            // 현재 에디터 내용을 문자열로 변환
            const currentContent = editorView.state.doc.textContent;

            // 내용이 변경되지 않았다면 업데이트 스킵
            if (currentContent === lastContent) {
              return;
            }
            lastContent = currentContent;

            const tocNodes = document.querySelectorAll(
              'div[data-type="toc-block"]'
            );

            tocNodes.forEach((tocNode) => {
              const headings = Array.from(
                editorView.dom.querySelectorAll("h2, h3")
              ).map((el, index) => {
                const id = el.id || `heading-${index}`;
                if (!el.id) el.id = id;
                return {
                  id,
                  text: el.textContent || "",
                  level: el.tagName === "H2" ? 2 : 3,
                };
              });

              // requestAnimationFrame을 사용하여 렌더링 최적화
              requestAnimationFrame(() => {
                tocNode.innerHTML = `
                  <div class="toc-content" style="padding: 2rem; border: 1px solid #e5e7eb; border-radius: 0.5rem;">
                    <strong style="display: block; margin-bottom: 1rem; font-size: 1.8rem; color: #1a1a1a;">목차</strong>
                    <ul style="list-style: none; padding: 0; margin: 0;">
                      ${headings
                        .map(
                          (item) => `
                            <li style="
                              margin: 0.5rem 0;
                              padding-left: ${item.level === 3 ? "2rem" : "0"};
                              font-size: ${item.level === 2 ? "1.6rem" : "1.4rem"};
                              line-height: 1.5;
                            ">
                              <a href="#${item.id}" style="
                                color: #4b5563;
                                text-decoration: none;
                                transition: color 0.2s;
                              ">${item.text}</a>
                            </li>
                          `
                        )
                        .join("")}
                    </ul>
                  </div>
                `;
              });
            });
          };

          // 디바운스 처리
          let timeoutId: NodeJS.Timeout;
          const debouncedUpdate = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(updateTOC, 100);
          };

          // 초기 업데이트
          setTimeout(updateTOC, 0);

          return {
            update: debouncedUpdate,
          };
        },
      }),
    ];
  },
});
