"use client";

import { z } from "zod";
import { BoardType } from "@/app/api/apiEnums";
import { buildFieldConfigs } from "@/app/board/constants";
import { decode } from "html-entities";

/**
 * 게시판 기본 타입
 */
const ProcessStepSchema = z.enum(["WAITING", "IN_PROGRESS", "COMPLETED"]);
export type ProcessStepSchemaType = z.infer<typeof ProcessStepSchema>;

const FileLike = z.custom<File>(
  (v) => typeof File !== "undefined" && v instanceof File,
  { message: "유효한 File이 아닙니다." }
);

export const FileSchema = z.object({
  id: z.number().optional(),
  files: z.array(z.instanceof(File)).optional(),
});

export const thumbNailFileSchema = z.object({
  id: z.number().optional(),
  groupId: z.number().optional(),
  name: z.string().optional(),
  path: z.string().optional(),
  originalFileName: z.string().optional(),
  file: FileLike.nullish(),
});

/*
 * 허용되는 값:
 *  - 숫자 (ex: 123, "123") → number
 *  - null / undefined / NaN / "" 등 → null
 */
const numberOrNull = () =>
  z.preprocess((val) => {
    const parsed = Number(val);
    return isNaN(parsed) ? null : parsed;
  }, z.number().nullish());

export const DefaultCreateBoardSchema = z.object({
  //   id: z.number().optional(),
  title: z.string().optional().describe("제목"),
  description: z.string().optional().describe("설명"),
  content: z.string().optional().describe("내용"),
  hashTags: z.array(z.string()).optional(),
  lawyerIds: z.array(z.number()).optional(),
  businessCategoryIds: z.array(z.number()).optional(),
  businessCategoryId: numberOrNull(),
  centerSeq: numberOrNull(),
  status: z.enum(["ENABLED", "DISABLED"]).default("ENABLED").optional(),
  pinned: z.boolean().default(false).optional(),
  result: z.string().optional(),
  documentNumber: z.string().default("").optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
  metaTitle: z.string().optional(),
  subTitle: z.string().optional(),
  thumbnailSeq: z.number().optional().describe("파일 PK"),
  subType: z.number().optional().describe("공통코드 번호"),
  thumbnail: thumbNailFileSchema.optional(),
  branchInformationSeq: z
    .number()
    .optional()
    .describe("공통코드 - 업무분야 코드"),
  processStep: ProcessStepSchema.optional(), // 진행여부
  hit: z.number().default(0).optional(),
});

export const IdSchema = z
  .number()
  .positive("수정 대상 게시글 일련번호를 입력해주세요.");

export const DefaultUpdateBoardSchema = z.object({
  id: z.number().positive("수정 대상 게시글 일련번호를 입력해주세요."),
  ...DefaultCreateBoardSchema.shape,
});

export const DefaultSearchBoardSchema = z.object({
  ...DefaultUpdateBoardSchema.shape,
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export type DefaultUpdateBoardSchemaType = z.infer<
  typeof DefaultUpdateBoardSchema
>;

export type DefaultCreateBoardSchemaType = z.infer<
  typeof DefaultCreateBoardSchema
>;

export type DefaultSearchBoardSchemaType = z.infer<
  typeof DefaultSearchBoardSchema
>;

const fieldTypeMap: Record<string, z.ZodTypeAny> = {
  ...DefaultCreateBoardSchema.shape,
};

export function createBoardSchema(boardType: BoardType) {
  const fieldConfigs = buildFieldConfigs(boardType);

  const schemaShape: Record<string, z.ZodTypeAny> = {};

  Object.entries(fieldConfigs).forEach(([fieldName, config]) => {
    let baseType = fieldTypeMap[fieldName] ?? z.any();
    const unwrapped = unwrapZodOptional(baseType);

    // validate 여부에 따라 .min(1) 같은 제약 걸기
    if (config?.validate) {
      if (unwrapped instanceof z.ZodString) {
        baseType = unwrapped
          .trim()
          .min(1, `${config.label ?? fieldName}을 입력해주세요`);
      } else if (unwrapped instanceof z.ZodNumber) {
        baseType = unwrapped.min(
          1,
          config.message ?? `${config.label ?? fieldName}을 입력해주세요`
        ); // 1 이상
      } else if (unwrapped instanceof z.ZodArray) {
        baseType = unwrapped.min(
          1,
          config.message ??
            `${config.label ?? fieldName}을 1건 이상 선택해주세요`
        );
      } else if (
        fieldName === "thumbnail" &&
        unwrapped instanceof z.ZodObject
      ) {
        baseType = unwrapped.extend({
          path: z.string({
            required_error: `${config.label ?? "썸네일"} 이미지를 업로드 해주세요`,
            invalid_type_error: `${config.label ?? "썸네일"} 경로가 잘못되었습니다`,
          }),
        });
      } else {
        baseType = baseType.refine((val) => val !== null && val !== undefined, {
          message:
            config.message ?? `${config.label ?? fieldName}을 입력해주세요`,
        });
      }
    } else {
      baseType = baseType.optional();
    }

    schemaShape[fieldName] = baseType;
  });

  return z.object(schemaShape);
}

/**
 * 업무분야 - BoardContent
 */
export const BusinessCategoryBoardSchema = z
  .object({
    conceptImg: z.string().optional(),
    processTitle: z.string().optional(),
    processSubTitle1: z.string().optional(),
    processSubTitle2: z.string().optional(),
    conceptTitle: z.string().optional(),

    // 숫자 키를 문자열로 받는 구조
    conceptSubTitle: z.array(z.string()).optional(), // { "1": "..." , "2": "..." }
    conceptSubContent: z.array(z.string()).optional(),

    supportContentGreeting: z.string().optional(),
    supportContentContent: z.string().optional(),
    supportContentTitle: z.string().optional(),
  })
  .transform((data) => {
    const result: Record<string, string> = {};

    data.conceptSubTitle?.forEach((item, index) => {
      result[`CONCEPT_SUB_TITLE${index + 1}`] = item;
    });
    data.conceptSubContent?.forEach((item, index) => {
      result[`CONCEPT_SUB_CONTENT${index + 1}`] = item;
    });

    return {
      CONCEPT_IMG: data.conceptImg,
      PROCESS_TITLE: data.processTitle,
      PROCESS_SUB_TITLE1: data.processSubTitle1,
      PROCESS_SUB_TITLE2: data.processSubTitle2,

      CONCEPT_TITLE: data.conceptTitle,

      SUPPORT_CONTENT_GREETING: data.supportContentGreeting,
      SUPPORT_CONTENT_TITLE: data.supportContentTitle,
      SUPPORT_CONTENT_CONTENT: data.supportContentContent,

      ...result,
    };
  });

export type BusinessCategoryBoardSchemaType = z.input<
  typeof BusinessCategoryBoardSchema
>;

/**
 * 업무사례 - BoardContent
 */
export const BusinessCaseBoardSchema = z
  .object({
    lawyerSearchReasonSectionSubContent: z
      .array(z.string())
      .optional()
      .describe("변호사를 찾게 된 경우 내용"),
    caseIssueSectionSubContent: z
      .array(z.string())
      .optional()
      .describe("사건의 특징"),
    supportContentContent: z.string().optional().describe("조력 내용"),
    caseResultInfo: z.array(z.string()).max(2).optional().describe("사건결과"),
    caseResultMeaningSectionContent: z
      .string()
      .optional()
      .describe("사건결과 의의"),
    caseResultSectionImageUrl: z.string().nullish().describe("사건결과 이미지"),
    caseResultSectionImage:
      FileSchema.nullish().describe("사건결과 이미지 파일"),
  })
  .transform((data) => {
    const resultArray: { key: string; content: string }[] = [];

    // 변호사를 찾게 된 경우 내용
    data.lawyerSearchReasonSectionSubContent?.forEach((item, index) => {
      resultArray.push({
        key: `LAWYER_SEARCH_REASON_SECTION_SUB_CONTENT${index + 1}`,
        content: item,
      });
    });

    // 사건의 특징
    data.caseIssueSectionSubContent?.forEach((item, index) => {
      resultArray.push({
        key: `CASE_ISSUE_SECTION_SUB_CONTENT${index + 1}`,
        content: item,
      });
    });

    // 사건결과
    data.caseResultInfo?.forEach((item, index) => {
      resultArray.push({
        key: `CASE_RESULT_INFO${index + 1}`,
        content: item,
      });
    });

    // 조력 내용
    if (data.supportContentContent) {
      resultArray.push({
        key: "SUPPORT_CONTENT_CONTENT",
        content: data.supportContentContent,
      });
    }

    // 사건결과 의의
    if (data.caseResultMeaningSectionContent) {
      resultArray.push({
        key: "CASE_RESULT_MEANING_SECTION_CONTENT",
        content: data.caseResultMeaningSectionContent,
      });
    }

    // 사건결과 이미지 URL
    if (data.caseResultSectionImageUrl) {
      resultArray.push({
        key: "CASE_RESULT_SECTION_IMAGE_URL",
        content: data.caseResultSectionImageUrl,
      });
    }

    // 배열 반환 (이미지 파일은 별도 처리 필요하면 함께 반환)
    return {
      contents: resultArray,
      caseResultSectionImage: data.caseResultSectionImage,
    };
  });

export type BusinessCaseBoardSchemaType = z.input<
  typeof BusinessCaseBoardSchema
>;

/**
 * 의뢰인 후기기 - BoardContent
 */

export const ClientReviewType = z.enum(["편지", "문자"]);

export const ClientReviewBoardSchema = z
  .object({
    clientReviewType: ClientReviewType.optional().describe("후기 유형"),
    lawyerSearchReasonSectionSubContent: z
      .array(z.string())
      .optional()
      .describe("변호사 검색 이유"),
    caseResultSectionContent: z
      .array(z.string())
      .optional()
      .describe("사건결과"),
    supportContentSubContent: z
      .array(z.string())
      .optional()
      .describe("조력 내용"),
  })
  .transform((data) => {
    const resultArray: { key: string; content: string }[] = [];

    // 변호사 검색 이유 섹션 내용
    data.lawyerSearchReasonSectionSubContent?.forEach((item, index) => {
      resultArray.push({
        key: `LAWYER_SEARCH_REASON_SECTION_SUB_CONTENT${index + 1}`,
        content: item,
      });
    });

    // 사건 결과 섹션 내용
    data.caseResultSectionContent?.forEach((item, index) => {
      resultArray.push({
        key: `CASE_RESULT_SECTION_CONTENT${index + 1}`,
        content: item,
      });
    });

    // 지원 내용 하위 콘텐츠
    data.supportContentSubContent?.forEach((item, index) => {
      resultArray.push({
        key: `SUPPORT_CONTENT_SUB_CONTENT${index + 1}`,
        content: item,
      });
    });

    // 고객 리뷰 타입 추가
    if (data.clientReviewType) {
      resultArray.push({
        key: "CLIENT_REVIEW_TYPE",
        content: data.clientReviewType,
      });
    }

    return resultArray;
  });

export type ClientReviewBoardSchemaType = z.input<
  typeof ClientReviewBoardSchema
>;

/**
 * Q&A 라운지 - BoardContent
 */
export const QnABoardSchema = z
  .object({
    questionContent: z
      .array(z.string())
      .max(2)
      .optional()
      .describe("[0] 질문, [1] 답변"),
  })
  .transform((data) => {
    // const result: Record<string, string> = {};

    // 20250723
    // data.questionContent?.forEach((item, index) => {
    //   result[`QUESTION_CONTENT${index + 1}`] = item;
    // });

    // return {
    //   ...result,
    // };

    return (data.questionContent ?? []).map((item, index) => ({
      key: `QUESTION_CONTENT${index + 1}`,
      content: item,
    }));
  });

export type QnABoardSchemaType = z.input<typeof QnABoardSchema>;

/**
 * 차액가맹금 - BoardContent
 */
export const ClassActionBoardSchema = z
  .object({
    classActionContent: z.string().optional(),
  })
  .transform((data) => {
    return {
      CLASS_ACTION_CONTENT: data.classActionContent,
    };
  });

export type ClassActionBoardSchemaType = z.input<typeof ClassActionBoardSchema>;

/**
 * 언론보도 - BoardContent
 */
export const MediaNewsBoardSchema = z
  .object({
    reporterInfo: z.string().optional().describe("기자 및 이메일"),
    publishedDate: z
      .string()
      .min(1, "언론보도 등록일을 입력해주세요")
      .describe("언론보도 등록일"),
    originalUrl: z
      .string()
      .min(1, "언론보도 전문보기 URL을 입력해주세요")
      .describe("언론보도 전문보기 URL"),
    headlineSummary: z
      .string()
      .refine(
        (value) => {
          const text = decode(value.replace(/<[^>]*>/g, ""))
            .replace(/[\u00A0\u200B-\u200D\u2060\uFEFF]/g, "")
            .trim();

          return text.length > 0;
        },
        { message: "언론보도 요약 내용을 입력해주세요" }
      )
      .describe("언론보도 요약 html"),
  })
  .transform((data) => {
    return [
      { key: "REPORTER_INFO", content: data.reporterInfo },
      { key: "PUBLISHED_DATE", content: data.publishedDate },
      { key: "ORIGINAL_URL", content: data.originalUrl },
      { key: "HEADLINE_SUMMARY", content: data.headlineSummary },
    ];
  });

export type MediaNewsBoardSchemaType = z.input<typeof MediaNewsBoardSchema>;

export const BoardContentSchema = z.object({
  content: z.string(),
});

export type BoardContentSchemaType = z.input<typeof BoardContentSchema>;

/**
 * 게시판 검색 타입
 */
export type BoardSearchParams = {
  states?: (string | number)[] | undefined;
  selectColumn?: string | number | undefined | null;
  keyword?: string;
  startAt?: Date;
  endAt?: Date;
  categoryDepth1?: string;
  categoryDepth2?: string;
};

/* optional 설정 벗기기 */
function unwrapZodOptional<T extends z.ZodTypeAny>(schema: T): z.ZodTypeAny {
  return schema._def?.innerType ?? schema;
}

const queryString = (params: Record<string, string>) => {
  const urlParams = new URLSearchParams();

  for (const key in params) {
    const value = params[key];
    if (!!value) {
      urlParams.set(key, value);
    }
  }

  const queryString = urlParams.toString();

  if (queryString) return "?" + queryString;

  return "";
};
