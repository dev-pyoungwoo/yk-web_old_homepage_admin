import { MetaTagValues } from "@/app/board/components/MetaTagInputProps";
import { Lawyer } from "@/app/api/service/lawyerApi";

export type ServiceResponseError = {
  errorCode: number;
  message: string;
  timeStamp: Date;
  details: string[];
};

export type ServiceResponse<T> = {
  data: T;
  code: number;
  message: string;
};

// 파일 데이터
export type FileData = {
  id: number;
  groupId: number;
  name: string;
  path: string;
  originalFileName: string;
};

// 주소 타입
export type Address = {
  /** 우편번호 */
  zipcode?: string;

  /** 주소 */
  address?: string;

  /** 상세주소 */
  addressDetail?: string;
};

// 해시태그 타입
export type resultHashtag = {
  id: number;
  keyword: string;
};

// UseStatus Enum 선언
export type UseStatus = "ENABLED" | "DISABLED";

export type SaveBoard = {
  /* 연관 업무분야 */
  businessCategoryIds: number[];

  /* 담당 변호사 */
  lawyerIds: number[];

  /* 게시글 상세 콘텐츠 */
  boardContents: { key: string; content: string }[];

  /* 해시태그 */
  hashTags?: string[];

  /* 서브타입 - 분류(기사, 방송출연, 인터뷰, 자문) */
  subType?: number;
};

export type SelectBoard = {
  /* 순번 */
  no?: number;

  /* 언론보도 seq */
  id: number;

  /* 연관 업무분야 */
  businessCategories?: number[];

  /* 연관 변호사 */
  lawyers?: lawyerInfo[];

  /* 해시태그 */
  hashTags?: resultHashtag[];

  /** 작성일(등록일) */
  createdAt: Date;

  /** 조회수 */
  hit: number;
};

/* 게시판 공통 타입(Base) */
export type BoardBase<T extends SaveBoard | SelectBoard> = MetaTagValues &
  T & {
    /* 게시글 제목 */
    title: string;

    /* 매체 정보 */
    subTitle?: string;

    /** 상태(노출여부) */
    status?: UseStatus;

    /* 설명 */
    description?: string;

    /* 상단 고정 여부 */
    pinned?: boolean;

    /* 업무 분야 */
    businessCategoryId?: number;

    /* 센터 정보 */
    centerSeq?: number;

    /* 결과 */
    result?: string;

    /* 썸네일 이미지 */
    thumbnail?: FileData;

    /* 분사무소 정보(seq) */
    branchInformation?: number;

    /* board-content */
    content?: string;
  };

/* 변호사 간편정보 */
type lawyerInfo = Pick<Lawyer, "id" | "name" | "business"> & {
  subFix: string;
  url: string;
};

/* 페이징 공통 옵션 */
export type PagingOptions = {
  page: number;
  size: number;
  sort?: string;
};
