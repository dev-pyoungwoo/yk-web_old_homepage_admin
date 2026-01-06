import {
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Pencil,
} from "lucide-react";

/* 폰트 사이즈 */
export const fontSizes = [
  { text: "크기", id: "" },
  { text: "12", id: "1.2rem" },
  { text: "14", id: "1.4rem" },
  { text: "16", id: "1.6rem" },
  { text: "18", id: "1.8rem" },
  { text: "20", id: "2rem" },
  { text: "24", id: "2.4rem" },
  { text: "30", id: "3rem" },
  { text: "32", id: "3.2rem" },
  { text: "34", id: "3.4rem" },
  { text: "36", id: "3.6rem" },
  { text: "38", id: "3.8rem" },
  { text: "40", id: "4rem" },
];

/* 본문 */
export const blockTypes = [
  { id: "paragraph", text: "본문" },
  { id: "heading-1", text: "제목 1" },
  { id: "heading-2", text: "제목 2" },
  { id: "heading-3", text: "제목 3" },
  // { id: "code", text: "정형 문단" },
];

/* 컬러 */
export const defaultColors = [
  "#000000",
  "#FF0000",
  "#FFA500",
  "#FFFF00",
  "#008000",
  "#00FFFF",
  "#0000FF",
  "#800080",
  "#FFC0CB",
  "#A52A2A",
  "#808080",
  "#F5F5DC",
  "#008080",
  "#DAA520",
  "#F0E68C",
  "#ADFF2F",
  "#40E0D0",
  "#1E90FF",
  "#BA55D3",
  "#FF69B4",
  "#A9A9A9",
  "#B0C4DE",
  "#D2691E",
  "#2E8B57",
];

/* 콜아웃 종류 */
export const CALLOUT_VARIANTS = [
  { id: "info", label: "정보", Icon: Lightbulb, color: "text-blue-500" },
  {
    id: "success",
    label: "성공",
    Icon: CheckCircle2,
    color: "text-emerald-500",
  },
  {
    id: "warning",
    label: "경고",
    Icon: AlertTriangle,
    color: "text-amber-500",
  },
  { id: "danger", label: "위험", Icon: AlertCircle, color: "text-red-500" },
  { id: "note", label: "노트", Icon: Pencil, color: "text-slate-500" },
] as const;
