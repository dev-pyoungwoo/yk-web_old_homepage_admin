import Table from "@tiptap/extension-table";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import { mergeAttributes } from "@tiptap/core";

const HEADER_STYLE = `
  border: 2px solid #d1d5db;
  background-color:#f3f4f6; text-align:center; 
  font-size:2rem; 
  font-weight:600; 
  color:#374151; 
  padding:2rem; 
  position:relative;
  `;
const CELL_STYLE = `
  border:1px solid #e2e8f0;
  text-align:center; 
  font-size:1.8rem; 
  color:#374151; 
  padding:2rem; 
  position:relative;
  cursor:default;
  `;
const ROW_STYLE = `
  border-bottom:2px solid #e5e7eb; 
  text-align:center; 
  font-size:1.8rem; 
  color:#374151; 
  padding:2rem;
`;

export const CustomTable = Table.extend({
  // Table 자체 옵션
  addOptions() {
    return {
      ...this.parent?.(),
      resizable: true,
      HTMLAttributes: {
        style: `
          font-size: 1.8rem;
          text-align: left;
          color: #6b7280;
          border-collapse: collapse;
          width: 100%;
        `,
      },
      // 헤더 위치에 대한 옵션 추가
      allowHeaderRow: true,
      allowHeaderColumn: true,
    };
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "table",
      mergeAttributes(
        this.options.HTMLAttributes, // 기존 옵션에 지정한 속성
        HTMLAttributes // 인스턴스/명령으로 들어온 속성
      ),
      0,
    ];
  },

  // 하위 노드(헤더/셀/행) 확장 주입
  addExtensions() {
    return [
      TableHeader.configure({
        HTMLAttributes: { style: HEADER_STYLE },
      }),
      TableRow.configure({
        HTMLAttributes: { style: ROW_STYLE },
      }),
      TableCell.configure({
        HTMLAttributes: { style: CELL_STYLE },
      }),
    ];
  },
});
