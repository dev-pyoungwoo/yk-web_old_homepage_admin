import BranchCreate from "@/app/branch/components/BranchCreate";
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import { convertToDataType } from "@/app/branch/utils";
import BranchUpdate from "@/app/branch/components/BranchUpdate";
import { ResponseBranch, selectBranch } from "@/app/api/service/branchApi";

export default async function branchInformation({
  params: { id },
}: {
  params: { id: string };
}) {
  const create = !!(id && id === "insert");
  let res;

  const common_code = await CommonCodeFindByGroupCode(["REGION_CODE"]);
  const regionData = [
    {
      id: "",
      text: "선택해주세요",
      code: "",
    },
    ...(common_code?.data?.REGION_CODE || []).map(convertToDataType),
  ];

  if (!create) {
    res = await selectBranch(id);
  }

  return (
    <>
      {create ? (
        <BranchCreate region={regionData} />
      ) : (
        <BranchUpdate region={regionData} data={res?.data as ResponseBranch} />
      )}
    </>
  );
}
