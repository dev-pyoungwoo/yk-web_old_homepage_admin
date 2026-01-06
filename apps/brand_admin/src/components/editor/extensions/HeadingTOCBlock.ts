import { Node } from "@tiptap/core";
import { Plugin, PluginKey } from "prosemirror-state";
import { Node as PMNode, DOMOutputSpec } from "prosemirror-model";

type NumberedItem = TOCItem & { no: string };

function numberizeTOC(items: TOCItem[]): NumberedItem[] {
  let h2 = 0,
    h3 = 0;
  return items.map((it) => {
    if (it.level === 2) {
      h2 += 1;
      h3 = 0;
      return { ...it, no: String(h2).padStart(2, "0") };
    } else {
      // H3가 먼저 나오는 예외 대비
      if (h2 === 0) h2 = 1;
      h3 += 1;
      return {
        ...it,
        no: `${String(h2).padStart(2, "0")}-${String(h3).padStart(2, "0")}`,
      };
    }
  });
}

type TOCItem = { id: string; text: string; level: number };

type TOCStyleDef = {
  container: string;
  title: string;
  list: string;
  listContainer: string;
  li: (level: number) => string;
  link: string;
  empty: string;
};

// 1) 스타일 “한 곳”에서만 정의
const TOC_STYLE: TOCStyleDef = {
  container: `
    padding:2.4rem; border-radius:1rem; background:#EEF1F5;
    display:flex; flex-direction:column; gap:1.6rem; align-items:center;
  `,
  title: `display:block; font-size:2rem; font-weight:800; color:#1d1d1d;`,
  listContainer: `width:100%; background:#FFFFFF; border-radius:1rem; padding:3% 0; display:flex; align-items:start; justify-content:center; padding:3% 0;`,
  list: `list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:1.4rem;`,
  li: (level) =>
    level === 2
      ? `
      display:grid; grid-template-columns:auto 1fr; align-items:center; column-gap:1.6rem;
      font-size:2rem; font-weight:800; color:#102169; line-height:1.5;
    `
      : `
      display:grid; grid-template-columns:auto 1fr; align-items:center; column-gap:1.6rem;
      font-size:1.8rem; font-weight:600; color:#2934CF; line-height:1.6;
    `,
  link: `color:inherit; text-decoration:none; transition:opacity .2s;`,
  empty: `color:#6b7280; font-size:1.4rem; text-align:center;`,
};

// 2) 공용 HTML 문자열 빌더 (NodeView에서 innerHTML로 사용)
function buildTOCHTML(items: TOCItem[], s: TOCStyleDef = TOC_STYLE): string {
  const numbered = numberizeTOC(items);

  if (!numbered.length) {
    return `<div class="toc-content" style="${s.container}">
      <strong style="${s.title}">목차</strong>
      <p style="${s.empty}">등록된 목차가 없습니다.</p>
    </div>`;
  }

  const lis = numbered
    .map((it) => {
      if (it.level === 2) {
        // 좌측 번호 + 가는 구분선 + 제목 링크 (굵게)
        return `
      <li style="${s.li(2)}">
        <span style="min-width:3.6rem; text-align:right; font-weight:800; color:#102169;">
          ${it.no}
        </span>
        <div style="display:flex; align-items:center; gap:1.6rem; min-width:0;">
          <i style="flex:0 0 7rem; height:0.1rem; background:#A7B2C0;"></i>
          <a href="#${it.id}" style="${s.link}; white-space:normal; word-break:keep-all;">
            ${escapeHTML(it.text)}
          </a>
        </div>
      </li>`;
      }
      return `
        <li style="${s.li(3)}">
          <span style="min-width:3.6rem; text-align:right; font-weight:800; color:#102169; visibility:hidden;">
            ${it.no}
          </span>
          <div style="display:flex; align-items:center; gap:1.6rem; min-width:0;">
            <i style="flex:0 0 7rem; height:0.1rem; background:#A7B2C0; visibility:hidden;"></i>
            <a href="#${it.id}" style="${s.link}; white-space:normal; word-break:keep-all;">
              ${escapeHTML(it.text)}
            </a>
          </div>
        </li>`;
    })
    .join("");

  return `
    <div class="toc-content" style="${s.container}">
      <strong style="${s.title}">목차</strong>
      <div style="${s.listContainer}">
        <ul style="${s.list}">
          ${lis}
        </ul>
      </div>
    </div>`;
}

// 3) 공용 DOMSpec 빌더 (renderHTML/toDOM에 사용)
function buildTOCSpec(
  items: TOCItem[],
  tocJSON: string,
  s: TOCStyleDef = TOC_STYLE
): DOMOutputSpec {
  const numbered = numberizeTOC(items);

  const content: DOMOutputSpec =
    numbered.length === 0
      ? [
          "div",
          { class: "toc-content", style: s.container },
          ["strong", { style: s.title }, "목차"],
          ["p", { style: s.empty }, "등록된 목차가 없습니다."],
        ]
      : [
          "div",
          { class: "toc-content", style: s.container },
          ["strong", { style: s.title }, "목차"],
          [
            "div",
            { style: s.listContainer },
            [
              "ul",
              { style: s.list },
              ...numbered.map(
                (it): DOMOutputSpec =>
                  it.level === 2
                    ? [
                        "li",
                        { style: s.li(2) },
                        [
                          "span",
                          {
                            style:
                              "min-width:3.6rem; text-align:right; font-weight:800; color:#102169;",
                          },
                          it.no,
                        ],
                        [
                          "div",
                          {
                            style:
                              "display:flex; align-items:center; gap:1.6rem; min-width:0;",
                          },
                          [
                            "i",
                            {
                              style:
                                "flex:0 0 7rem; height:0.1rem; background:#A7B2C0;",
                            },
                          ],
                          [
                            "a",
                            {
                              href: `#${it.id}`,
                              style: `${s.link}; white-space:normal; word-break:keep-all;`,
                            },
                            it.text,
                          ],
                        ],
                      ]
                    : [
                        "li",
                        { style: s.li(3) },
                        [
                          "span",
                          {
                            style:
                              "min-width:3.6rem; text-align:right; font-weight:800; color:#102169; visibility:hidden;",
                          },
                          it.no,
                        ],
                        [
                          "div",
                          {
                            style:
                              "display:flex; align-items:center; gap:1.6rem; min-width:0;",
                          },
                          [
                            "i",
                            {
                              style:
                                "flex:0 0 7rem; height:0.1rem; background:#A7B2C0; visibility:hidden;",
                            },
                          ],
                          [
                            "a",
                            {
                              href: `#${it.id}`,
                              style: `${s.link}; white-space:normal; word-break:keep-all;`,
                            },
                            it.text,
                          ],
                        ],
                      ]
              ),
            ],
          ],
        ];

  return [
    "div",
    {
      "data-type": "toc-block",
      class: "toc-block",
      contenteditable: "false",
      "data-toc": tocJSON,
    },
    content,
  ];
}

// 간단한 escape (text만 보호)
function escapeHTML(s: string) {
  return s.replace(
    /[&<>"']/g,
    (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        m
      ] as string
  );
}

// --- headings 수집/패치 유틸 (당신 코드 그대로 사용 가능) ---
function collectHeadings(doc: PMNode): {
  items: TOCItem[];
  idPatches: Array<{ pos: number; id: string }>;
} {
  const items: TOCItem[] = [];
  const idPatches: Array<{ pos: number; id: string }> = [];

  doc.descendants((node: PMNode, pos: number) => {
    if (
      node.type?.name === "heading" &&
      (node.attrs?.level === 2 || node.attrs?.level === 3)
    ) {
      const id = node.attrs?.id || `heading-${Date.now()}-${pos}`;
      if (!node.attrs?.id) idPatches.push({ pos, id });
      items.push({ id, text: node.textContent || "", level: node.attrs.level });
    }
    return true;
  });

  return { items, idPatches };
}

export const HeadingTOCBlock = Node.create({
  name: "headingTocBlock",
  group: "block",
  atom: true,
  selectable: false,

  // 4) 옵션으로 스타일 오버라이드도 허용
  addOptions() {
    return {
      styles: TOC_STYLE as TOCStyleDef,
    };
  },

  addAttributes() {
    return {
      toc: {
        default: "[]",
        parseHTML: (el) => el.getAttribute("data-toc") || "[]",
        renderHTML: (attrs) => ({ "data-toc": attrs.toc }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="toc-block"]' }];
  },

  // 5) renderHTML에서 공용 DOMSpec 빌더 사용
  renderHTML({ node }) {
    let items: TOCItem[] = [];
    try {
      items = JSON.parse(node.attrs.toc || "[]");
    } catch {
      items = [];
    }
    return buildTOCSpec(items, node.attrs.toc || "[]", this.options.styles);
  },

  // 6) NodeView에서도 공용 HTML 빌더 사용
  addNodeView() {
    return ({ node }) => {
      let current = node;
      const dom = document.createElement("div");
      dom.setAttribute("data-type", "toc-block");
      dom.setAttribute("contenteditable", "false");
      dom.className = "toc-block";

      const onClick = (e: Event) => {
        const a = (e.target as HTMLElement).closest(
          'a[href^="#"]'
        ) as HTMLAnchorElement | null;
        if (!a) return;
        e.preventDefault();
        const id = a.getAttribute("href")?.slice(1);
        if (!id) return;
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      };

      const render = () => {
        let items: TOCItem[] = [];
        try {
          items = JSON.parse(current.attrs.toc || "[]");
        } catch {
          items = [];
        }
        dom.innerHTML = buildTOCHTML(items, (this as any).options.styles);
      };

      dom.addEventListener("click", onClick);
      render();

      return {
        dom,
        update(updatedNode: PMNode) {
          if (updatedNode.type !== current.type) return false;
          if (updatedNode.attrs.toc !== current.attrs.toc) {
            current = updatedNode;
            render();
          }
          return true;
        },
        destroy() {
          dom.removeEventListener("click", onClick);
        },
      };
    };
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
    const key = new PluginKey("headingTocBlock");
    return [
      new Plugin({
        key,
        appendTransaction: (trs, _old, state) => {
          if (!trs.some((tr) => tr.docChanged)) return null;

          const { items, idPatches } = collectHeadings(state.doc);
          const nextTOC = JSON.stringify(items);
          let tr = state.tr;

          idPatches.forEach(({ pos, id }) => {
            const node = tr.doc.nodeAt(pos);
            if (node && node.type.name === "heading" && !node.attrs.id) {
              tr = tr.setNodeMarkup(pos, undefined, { ...node.attrs, id });
            }
          });

          state.doc.descendants((node, pos) => {
            if (
              node.type.name === "headingTocBlock" &&
              node.attrs.toc !== nextTOC
            ) {
              tr = tr.setNodeMarkup(pos, undefined, {
                ...node.attrs,
                toc: nextTOC,
              });
            }
            return true;
          });

          return tr.steps.length ? tr : null;
        },
      }),
    ];
  },
});
