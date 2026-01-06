import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { BoardBase, resultHashtag, ServiceResponse } from "@/app/api/types";
import { convertDate } from "@/lib";
import { BoardType } from "@/app/api/apiEnums";
import { BoardBusinessSearchParams } from "@/app/api/service/boardBusinessCaseApi";
import { apiFetch } from "@/app/api/ApiFetch";

export type QALoungeContentType = {
  /* 업무사례 제목 */
  //   lawyerSearchReasonSectionTitle: string;

  //   /* 찾게 된 경위 */
  //   lawyerSearchReasonSectionSubContent: string[];

  //   /* 사건의 특징 */
  //   caseIssueSectionSubContent: string[];

  //   /* 조력 내용 */
  //   supportContentContent: string;

  //   /*
  //     1. 사건 결과
  //     2. 사건 결과 - 내용
  //    */
  //   caseResultInfo: string[];

  //   /* 사건 결과의 의의 */
  //   caseResultMeaningSectionContent: string;

  //   /* 판결문 이미지 */
  //   caseResultSectionImageUrl: string;

  /* 질문 */
  questionContent1: string;

  /* 답변 */
  questionContent2: string;


  /* 컨텐츠 자체 배열 */
  questionContent: string[];
};

export type BoardQALoungeResponse = BoardBase & {
  /* 순번 */
  no?: number;

  /* Q&A seq */
  id: number;

  /** 게시글 내용 */
  contents?: QALoungeContentType;

  /** 작성일(등록일) */
  createdAt: Date;

  /** 조회수 */
  hit: number;

  /* 해시태그 */
  hashTags?: resultHashtag[];

  /** 1차 업무분야 코드명 */
  parentCodeName: string;

  /** 2차 업무분야 코드명 */
  codeName: string;

  /** subType이 null 일땐 0으로 오고, 값이 있으면 객체 ==> 추후 변경되면 삭제 */
  subType?: number | {
    id: number;
    name: string;
    groupCode: string;
    subTitle?: string;
    parentId?: number;
  };
};


export type BoardQALoungeSave = BoardBase & {
  /** 게시글 내용 */
  contents?: QALoungeContentType;

};


const BaseUrl = "/board";
const api = apiFetchFactory(`${BaseUrl}`);
const type = BoardType.QA;

export const findBoardQALoungeByAll = async (
  page: number = 0,
  size: number = 50,
  conditions: BoardBusinessSearchParams = {}
) => {
  const baseParams = { page, size, type, sort: "id,desc", ...conditions };

  const queryString = new URLSearchParams(
    Object.entries({
      ...baseParams,
      startAt: convertDate(baseParams?.startAt),
      endAt: convertDate(baseParams?.endAt),
    })
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

  return await api.get<{
    totalElements: number;
    content: BoardQALoungeResponse[];
  }>(`?${queryString}`);
};


/**
 * 게시판 업로드 - Q & A 라운지
 * @param props
 */
export const createBoardQALounge = async (props: BoardQALoungeSave) => {
  const formData = new FormData();

  const createProps = {
    ...props,
    type,
  };

  // 1. dto json 데이터
  formData.append(
    "boardSaveDto",
    new Blob([JSON.stringify(createProps)], { type: "application/json" })
  );

  return (await apiFetch(`${BaseUrl}`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<BoardQALoungeResponse>;
};


/**
 * 게시판 수정 - Q & A 라운지
 * @param props
 */
export const updateBoardQALounge = async (
  id: number,
  props: BoardQALoungeSave
) => {
  const formData = new FormData();

  const updatedProps = {
    ...props,
    type,
  };

  // 1. dto json 데이터
  formData.append(
    "boardSaveDto",
    new Blob([JSON.stringify(updatedProps)], { type: "application/json" })
  );

  return (await apiFetch(`${BaseUrl}/${id}`, {
    method: "PATCH",
    body: formData,
  })) as ServiceResponse<BoardQALoungeResponse>;
};


/**
 * Q & A 라운지 게시글 단건조회
 * @param id
 */
export const selectBoardQALounge = async (id: number) => {
  return await api.get<BoardQALoungeResponse>(id);
};