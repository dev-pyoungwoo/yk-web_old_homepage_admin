import { NodeSelection } from "prosemirror-state";
import { mergeAttributes } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { useEffect, useRef, useState } from "react";

function ImageCardView(props: NodeViewProps) {
  const { node, updateAttributes, selected, editor, getPos } = props;
  const { src, alt, title, width } = node.attrs;

  const imgRef = useRef<HTMLImageElement>(null);
  const [resizing, setResizing] = useState(false);
  const startX = useRef(0);
  const startW = useRef(0);

  /* drag‑resize logic */
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!resizing) return;
      const delta = e.clientX - startX.current;
      updateAttributes({ width: Math.max(50, startW.current + delta) });
    };
    const up = () => setResizing(false);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
    };
  }, [resizing, updateAttributes]);

  const beginResize: React.MouseEventHandler<HTMLSpanElement> = (e) => {
    e.preventDefault();
    setResizing(true);
    startX.current = e.clientX;
    startW.current = imgRef.current?.offsetWidth ?? width ?? 100;
  };

  /* force node selection on click while editable */
  const selectNode = () => {
    if (!editor.view || !getPos) return;
    editor.view.dispatch(
      editor.view.state.tr.setSelection(
        NodeSelection.create(editor.view.state.doc, getPos())
      )
    );
  };

  return (
    <>
      <NodeViewWrapper
        className={`relative py-[3rem] px-[10rem] my-4 select-none ${selected ? "ring-2 ring-blue-500" : ""}`}
        style={{ backgroundColor: "#FAFAFA" }}
        onClick={editor.isEditable ? selectNode : undefined}>
        <div className="flex justify-center">
          {/* 이미지 중앙 정렬을 위한 컨테이너 */}
          <div
            className="relative"
            style={{ width: width ? `${width}px` : "80%" }}>
            <img
              ref={imgRef}
              src={src}
              alt={alt}
              title={title}
              className="w-full block"
            />

            {/* 리사이즈 핸들러 */}
            {selected && editor.isEditable && (
              <>
                <span className="absolute -top-1 -left-1 w-3 h-3 bg-white border border-gray-400 rounded z-20" />
                <span
                  onMouseDown={beginResize}
                  className="absolute right-0 bottom-0 translate-x-1/2 translate-y-1/2 w-3 h-3 bg-primary-700 border border-gray-400 rounded cursor-se-resize z-20"
                />
              </>
            )}
          </div>
        </div>
      </NodeViewWrapper>
      {alt && (
        <div className="mt-4 text-[#868E96] text-[1.6rem] text-center">
          {alt}
        </div>
      )}
    </>
  );
}

export const ImageCard = Image.extend({
  name: "imageCard",

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          return (
            el.getAttribute("width") ||
            (el.style.width ? parseInt(el.style.width) : null)
          );
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="image-card"]',
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const attrs = mergeAttributes(HTMLAttributes, {
      "data-type": "image-card",
    });

    return [
      "div",
      attrs,
      [
        "div",
        {
          style:
            "background-color: #FAFAFA; padding: 3rem 10rem; border-radius: 0.5rem;",
        },
        [
          "div",
          { style: "display: flex; justify-content: center;" },
          [
            "div",
            {
              style: `width: ${node.attrs.width ? `${node.attrs.width}px` : "80%"};`,
            },
            ["img", { src: node.attrs.src, alt: node.attrs.alt }],
          ],
        ],
      ],
      // alt 데이터가 있는경우 추가
      ...(node.attrs.alt
        ? [
            [
              "div",
              {
                style:
                  "margin-top: 1rem; text-align: center; color: #868E96; font-size: 1.6rem;",
              },
              node.attrs.alt,
            ],
          ]
        : []),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageCardView);
  },
});
