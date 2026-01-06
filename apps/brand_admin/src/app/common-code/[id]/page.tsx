import CommonCodeUpdateForm from "@/app/common-code/[id]/CommonCodeUpdateForm";
import { CommonCodeSelect } from "@/app/api/service/commonCodeApi";
import CommonCodeCreateForm from "@/app/common-code/[id]/CommonCodeCreateForm";

interface CommonCodeUpdatePageProps {
  params: Promise<{ id: string }>;
}

export default async function CommonCodeUpdatePage({
  params,
}: CommonCodeUpdatePageProps) {
  const { id } = await params;
  const codeList = (await CommonCodeSelect()).data;

  if (id === "new") {
    return <CommonCodeCreateForm codeList={codeList} />;
  } else {
    const data = codeList.find((item) => item.id === Number(id));

    if (!data) throw new Error("code not found");

    return <CommonCodeUpdateForm data={data} codeList={codeList} />;
  }
}
