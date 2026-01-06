import { BannerSelectId } from "@/app/api/service/bannerApi";
import { CenterOptions } from "@/app/api/service/centerInformationApi";
import BannerDetail from "@/app/banner/components/BannerDetail";
import { DataType } from "@/components/inputs";
import { Suspense } from "react";

export default async function BannerDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const res =
    params.id !== "insert" ? await BannerSelectId(Number(params.id)) : null;
  const centerData: DataType[] = await CenterOptions();
  const center: DataType[] = [{ id: "", text: "전체" }, ...centerData];

  return (
    <Suspense fallback={null}>
      <BannerDetail data={res?.data} centerOptions={center} />
    </Suspense>
  );
}
