import BusinessCategoryCreate from "@/app/category/component/BusinessCategoryCreate";
import {
  findEmptyBusinessCategoryList,
  selectBoardBusinessCategory,
} from "@/app/api/service/boardBusinessApi";
import { ArrayUtils } from "@/lib";
import { getLawyerOptions } from "@/app/api/service/lawyerApi";
import { CommonCodeFindByGroupCode } from "../../api/service/commonCodeApi";
import BusinessCategoryUpdate, {
  BoardBusinessCategory,
} from "@/app/category/component/BusinessCategoryUpdate";
import { transformContents } from "@/app/board/utils/util";

export default async function BusinessCategoryDetail({
  params: { id },
}: {
  params: { id: string };
}) {
  /* 업무분야 select data -> 등록되지 않은 데이터 list */
  const res = await findEmptyBusinessCategoryList();
  const businessCategories = res.data;
  ArrayUtils.Sort.single(businessCategories, "orderNumber", "asc");
  /* 업무분야 -> 연관 업무 분야 전용 */
  const businessCategory = await CommonCodeFindByGroupCode([
    "BUSINESS_CATEGORY_1",
  ]);

  /* 변호사 data option */
  const lawyer = await getLawyerOptions();

  /* 등록 컴포넌트 return */
  if (id === "insert") {
    return (
      <BusinessCategoryCreate
        relatedBusinessCategories={
          businessCategory?.data?.BUSINESS_CATEGORY_1 ?? []
        }
        businessCategories={businessCategories}
        lawyers={lawyer.data}
      />
    );
  }

  /* 수정 컴포넌트 return */
  // 1. 게시글 조회
  const data = await selectBoardBusinessCategory(id);

  const boardData: Record<string, unknown> = transformContents(
    data.data.content
  );

  const mergedData: BoardBusinessCategory = {
    contents: boardData,
    ...data.data.process,
  };

  return (
    <BusinessCategoryUpdate
      relatedBusinessCategories={
        businessCategory?.data?.BUSINESS_CATEGORY_1 ?? []
      }
      businessCategories={businessCategory?.data?.BUSINESS_CATEGORY_1 ?? []}
      lawyers={lawyer.data}
      initData={mergedData}
    />
  );
}
