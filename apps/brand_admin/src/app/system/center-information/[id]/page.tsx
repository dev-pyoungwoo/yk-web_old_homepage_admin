import CenterInformationCreate from "../_component/CenterInformationCreate";
import CenterInformationUpdate from "../_component/CenterInformationUpdate";
import { CenterInformationSelectById } from "@/app/api/service/centerInformationApi";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import { convertToDataType } from "../_component/utils";

export default async function CenterInformationDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const isCreate = !!(id && id === "insert");
  let centerData;

  // 공통 코드 조회 (업무분야)
  const commonCode = await CommonCodeFindByGroupCode(["BUSINESS_CATEGORY"]);

  const businessCategoryOptions = [
    {
      id: "" as string | number,
      text: "선택해주세요",
      code: "",
    },
    ...(commonCode?.data?.BUSINESS_CATEGORY[0]?.children || []).map((item) =>
      convertToDataType(item)
    ),
  ];

  // 수정 모드일 경우 데이터 조회
  if (!isCreate) {
    const res = await CenterInformationSelectById(Number(id));
    centerData = res?.data;
  }

  return (
    <>
      {isCreate ? (
        <CenterInformationCreate
          businessCategoryOptions={businessCategoryOptions}
        />
      ) : (
        <CenterInformationUpdate
          businessCategoryOptions={businessCategoryOptions}
          data={centerData}
        />
      )}
    </>
  );
}
