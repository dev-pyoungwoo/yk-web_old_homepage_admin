export type ClientReviewBoardType = {
  isSave: boolean;
  "2차 분야": number;
  "사무소명": number;
  "Tag 키워드"?: string[];
  "연관 업무분야"?: (number | string)[];
  "담당 변호사"?: (number | string)[];
  "제목": string;
  "의뢰인 유형": string;
  "후기 유형": string;
  "경위": string;
  "결과 요약": string;
  "사건 결과 및 후기": string;
  "조력 내용": string;
};
