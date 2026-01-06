/* 에디터 사이즈 */
import { BoardType } from "@/app/api/apiEnums";
import { BoardBase, SaveBoard } from "@/app/api/types";
import { useCallback, useMemo } from "react";

export const editorSize: string = "max-w-[90%] w-screen";
export const editorContainerStyle = {
  contentsClassName: "max-w-[90%]",
};

/* 입력 필드 인터페이스 */
export interface FieldConfig {
  /** 필드 표시 여부 */
  visible: boolean;
  /** 필드 라벨 */
  label?: string;
  /** 필수 입력 여부 -> 프론트 UX용 */
  required?: boolean;
  /* 실제 validation 적용 여부 */
  validate?: boolean;
  /* 메세지 */
  message?: string;
}

/* 게시판 필드 설정 */
export type BoardFieldConfigs = {
  [K in keyof BoardBase<SaveBoard>]?: FieldConfig;
};

/* 기본 게시판 필드 설정 */
export const DEFAULT_BOARD_FIELDS: BoardFieldConfigs = {
  status: {
    label: "공개 여부",
    visible: true,
    message: "공개 여부를 설정 해주세요",
  },
  pinned: {
    label: "상단 고정 여부",
    visible: true,
    message: "상단 고정 여부를 설정 해주세요",
  },
  content: {
    label: "내용",
    visible: false,
  },
  centerSeq: {
    label: "노출 사이트",
    visible: true,
    required: true,
    message: "노출 사이트를 설정 해주세요",
  },
  title: {
    label: "게시판 제목",
    visible: true,
    required: true,
    validate: true,
    message: "게시판 제목을 입력 해주세요",
  },
  description: {
    label: "게시판 설명",
    visible: false,
  },
  hashTags: {
    label: "해시태그 등록",
    visible: true,
    message: "해시태그를 등록 해주세요",
  },
  businessCategoryId: {
    label: "업무분야",
    visible: true,
    message: "업무분야를 설정 해주세요",
  },
  businessCategoryIds: {
    label: "연관 업무분야",
    visible: true,
    message: "연관 업무분야를 설정 해주세요",
  },
  lawyerIds: {
    label: "관련 구성원",
    visible: true,
    message: "관련 구성원을 설정 해주세요",
  },
  subTitle: {
    label: "유형",
    visible: true,
    validate: true,
    required: true,
    message: "유형을 입력 해주세요",
  },
  thumbnail: {
    label: "썸네일 이미지",
    visible: true,
    message: "썸네일 이미지를 등록 해주세요",
  },
  metaTitle: {
    visible: false,
  },
  metaDescription: {
    visible: false,
  },
  metaKeywords: {
    visible: false,
  },
  result: {
    label: "결과",
    visible: false,
    message: "결과를 입력 해주세요",
  },
  subType: {
    label: "분류",
    visible: false,
    message: "분류 값을 설정해주세요",
  },
} as const;

/* 게시판 타입별 필드 설정 */
export const BOARD_TYPE_FIELDS: Record<
  BoardType,
  Partial<BoardFieldConfigs>
> = {
  [BoardType.MEDIA_NEWS]: {
    title: {
      label: "언론보도 제목",
      visible: true,
      required: true,
      message: "언론보도 제목을 입력 해주세요",
    },
    subTitle: {
      label: "매체명",
      visible: true,
      required: true,
      message: "매체명을 입력 해주세요",
    },
    subType: {
      visible: true,
      required: true,
      validate: true,
    },
    businessCategoryId: {
      visible: false,
    },
    thumbnail: {
      visible: true,
      required: true,
      validate: true,
    },
  },
  [BoardType.BUSINESS_CASE]: {
    thumbnail: {
      visible: false,
    },
    result: {
      visible: true,
      required: true,
    },
  },
  [BoardType.CLIENT_REVIEW]: {
    thumbnail: {
      visible: false,
    },
    result: {
      visible: true,
      required: true,
    },
  },
  [BoardType.NOTICE]: {},
  [BoardType.QA]: {},
  [BoardType.BUSINESS_CATEGORY]: {},
  [BoardType.CLASS_ACTION]: {},
  [BoardType.BLOG]: {
    metaTitle: {
      visible: true,
    },
    metaKeywords: {
      visible: true,
    },
    metaDescription: {
      visible: true,
    },
    content: {
      visible: true,
    },
    subTitle: {
      visible: false,
      validate: false,
    },
  },
  [BoardType.LEGAL_INFO]: {
    subTitle: {
      visible: false,
      validate: false,
    },
  },
} as const;

/* 필드맵 병합 + fallback 채우기 (불변성 유지) */
export function buildFieldConfigs(
  boardType: BoardType,
  customFields?: Partial<BoardFieldConfigs>
): BoardFieldConfigs {
  const fallback: FieldConfig = {
    label: "",
    visible: false,
    required: false,
    validate: false,
    message: "",
  };

  const base = DEFAULT_BOARD_FIELDS;
  const byType = BOARD_TYPE_FIELDS[boardType] ?? {};
  const custom = customFields ?? {};

  const keys = new Set([
    ...Object.keys(base),
    ...Object.keys(byType),
    ...Object.keys(custom),
  ]) as Set<keyof BoardBase<SaveBoard>>;

  const out = {} as BoardFieldConfigs;
  for (const k of keys) {
    out[k] = {
      ...fallback,
      ...(base[k] ?? {}),
      ...(byType[k] ?? {}),
      ...(custom[k] ?? {}),
    } as FieldConfig;
  }
  return out;
}

/* 함수를 감싸 fields + getter 제공 */
export function useBoardFields(
  boardType: BoardType,
  customFields?: Partial<BoardFieldConfigs>
) {
  const fields = useMemo(
    () => buildFieldConfigs(boardType, customFields),
    [boardType, customFields]
  );

  const getFieldConfig = useCallback(
    (field: keyof BoardBase<SaveBoard>) =>
      fields[field] ?? {
        label: String(field),
        visible: false,
        required: false,
        validate: false,
        message: "",
      },
    [fields]
  );

  return { fields, getFieldConfig };
}
