import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import BusinessCategoryCreateForm from "@/app/business-category/components/BusinessCategoryCreateForm";
import CommonCodeUpdateForm from "@/app/business-category/components/BusinessCategoryUpdateForm";
import { redirect } from "next/navigation";

interface CommonCodeUpdatePageProps {
  params: Promise<{ id: string }>;
}

export default async function CommonCodeUpdatePage({
  params,
}: CommonCodeUpdatePageProps) {
  const { id } = await params;
  const redirectUrl = "/business-category";

  const codeList =
    (await CommonCodeFindByGroupCode(["BUSINESS_CATEGORY"])).data
      ?.BUSINESS_CATEGORY[0].children || [];

  if (id === "new") {
    return (
      <BusinessCategoryCreateForm
        redirectUrl={redirectUrl}
        codeList={codeList}
      />
    );
  } else {
    const data = codeList.find((item) => item.id === Number(id));

    if (!data) {
      redirect(redirectUrl);
    }

    return (
      <CommonCodeUpdateForm
        redirectUrl={redirectUrl}
        data={data}
        codeList={codeList}
      />
    );
  }
}
