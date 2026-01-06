/* -----------------------------------------------------------------------------
 * ResizableImage.tsx – CLEAN, syntax‑error‑free version
 * ---------------------------------------------------------------------------*/
import { NodeSelection } from "prosemirror-state";
import {
  NodeViewProps,
  ReactNodeViewRenderer,
  NodeViewWrapper,
} from "@tiptap/react";
import Image from "@tiptap/extension-image";
import { mergeAttributes } from "@tiptap/core";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

/* -------------------------------------------------------------------------
 * React NodeView (handles resize + selection)
 * -----------------------------------------------------------------------*/
function ResizableImageView(props: NodeViewProps) {
  const { node, updateAttributes, selected, editor, getPos } = props;
  const {
    src,
    alt,
    title,
    width,
    height,
    textAlign = "left",
    href,
  } = node.attrs;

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

  const onWrapperClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (editor.isEditable) {
      e.preventDefault();
      selectNode();
    }
  };

  const WrapperTag = editor.isEditable ? "span" : "a";

  return (
    <NodeViewWrapper
      as="div"
      style={{ textAlign, display: "block", width: "100%" }}
      className={clsx(
        "tiptap-resizable-image relative inline-block select-none",
        selected && "ring-2 ring-blue-500"
      )}
      onClick={onWrapperClick}>
      <WrapperTag
        {...(!editor.isEditable && {
          href: href ?? src,
          target: "_blank",
          rel: "noopener noreferrer",
        })}
        style={{ display: "inline-block" }}>
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          title={title}
          width={width || undefined} // HTML 속성으로 width 추가
          height={height || undefined} // HTML 속성으로 height 추가
          style={{ width: width ? `${width}px` : undefined, height }}
          className="block"
        />
      </WrapperTag>

      {selected && (
        <>
          <span className="absolute -top-1 -left-1 w-3 h-3 bg-white border border-gray-400 rounded z-20" />
          <span
            onMouseDown={beginResize}
            className="absolute right-0 bottom-0 translate-x-1/2 translate-y-1/2 w-3 h-3 bg-primary-700 border border-gray-400 rounded cursor-se-resize z-20"
          />
        </>
      )}
    </NodeViewWrapper>
  );
}

/* -------------------------------------------------------------------------
 * Extension definition
 * -----------------------------------------------------------------------*/
export const ResizableImage = Image.extend({
  name: "image", // override default node
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          // 이미지의 width 속성이나 style.width 값을 가져옴
          return (
            el.getAttribute("width") ||
            (el.style.width ? parseInt(el.style.width) : null)
          );
        },
      },
      height: {
        default: null,
        parseHTML: (el) => {
          return (
            el.getAttribute("height") ||
            (el.style.height ? parseInt(el.style.height) : null)
          );
        },
      },
      textAlign: {
        default: "left",
        parseHTML: (el) => {
          // 이미지 자체의 정렬 속성 확인
          let textAlign = el.getAttribute("data-text-align");

          if (!textAlign) {
            // 부모 요소의 text-align 스타일 확인
            let parent = el.parentElement;
            while (parent) {
              if (parent.style && parent.style.textAlign) {
                textAlign = parent.style.textAlign;
                break;
              }
              parent = parent.parentElement;
            }
          }

          return textAlign || "left";
        },

        renderHTML: ({ textAlign }) =>
          textAlign ? { style: `text-align:${textAlign}` } : {},
      },
      href: {
        default: null,
        parseHTML: (el) => el.getAttribute("href"),
      },
    };
  },

  renderHTML({ HTMLAttributes }) {
    const {
      href,
      width,
      height,
      style: prevStyle = "",
      ...rest
    } = HTMLAttributes;
    const wrapperStyle = `display:block;width:100%;${prevStyle}`.trim();

    const imgAttrs = mergeAttributes(rest, {
      ...(width ? { width } : {}),
      ...(height ? { height } : {}),
    });

    // img 태그 정의
    const imageNode = ["img", imgAttrs] as const;

    // href 있으면 <a><img></a>, 없으면 <img>만
    const innerNode = href
      ? [
          "a",
          {
            href, // href가 undefined가 아님이 확정
            target: "_blank",
            style: "display:inline-block;",
          },
          imageNode,
        ]
      : imageNode;

    return ["div", { style: wrapperStyle }, innerNode];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView);
  },
});
