import z from "zod";

const DeafultBoardCsvSchema = z.object({
  "1차 분야": z.string(),
  "2차 분야": z.string(),
  "사무소명": z.string(),
  "Tag 키워드": z.string().nullish(),
  "연관 업무분야": z.string().nullish(),
  "담당 변호사": z.string().nullish(),

  "제목": z.string(),
});

const BoardQnALoungeSchema = z.object({
  "1차 분야": z.string(),
  "2차 분야": z.string(),
  "의뢰인 유형": z.string(),
  "Tag 키워드\n(최대 5개)": z.string().nullish(),
  "연관 2차 분야\n(최대 6개)": z.string().nullish(),
  "질문 제목": z.string(),
  "질문 내용": z.string(),
  "답변 내용": z.string(),
});

const BoardClientReviewSchema = DeafultBoardCsvSchema.extend({
  "의뢰인 유형": z.string(),
  "후기 유형": z.string(),
  "경위": z.string(),
  "결과 요약": z.string(),
  "사건 결과 및 후기": z.string(),
  "조력 내용": z.string(),
});

const BoardBusinessCaseSchema = DeafultBoardCsvSchema.extend({
  "의뢰인 유형": z.string(),
  "경위": z.string(),
  "사건의 특징": z.string(),
  "조력 내용": z.string(),
  "결과 요약": z.string(),
  "사건의 결과": z.string(),
  "판결문 파일명": z.string().nullish(),
  "사건 결과의 의의": z.string(),
  "ENG_ID\n(파일명이관시 필요 값)": z.string().nullish(),
});

export {
  DeafultBoardCsvSchema,
  BoardClientReviewSchema,
  BoardBusinessCaseSchema,
  BoardQnALoungeSchema,
};
