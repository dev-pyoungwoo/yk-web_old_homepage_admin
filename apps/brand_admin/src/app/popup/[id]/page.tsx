import PopupDetail from "@/app/popup/component/PopupDetail";
import { PopupSelectId, ResponsePopup } from "@/app/api/service/popupApi";
import { CenterOptions } from "@/app/api/service/centerInformationApi";

export default async function popupDetailPage({
  params: { id },
}: {
  params: { id: string };
}) {
  const res = id && id !== "insert" ? await PopupSelectId(Number(id)) : null;

  // 센터 정보(SELECT BOX DATA)
  const centerData = await CenterOptions();

  return (
    <PopupDetail data={res?.data as ResponsePopup} centerOptions={centerData} />
  );
}
