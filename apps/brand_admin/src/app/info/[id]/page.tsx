import WebsiteInfoCreate from "@/app/info/components/WebsiteInfoCreate";
import WebsiteInfoUpdate from "@/app/info/components/WebsiteInfoUpdate";
import {
  ResponseWebsiteInformation,
  selectWebsiteInfo,
} from "@/app/api/service/websiteinformationApi";

export default async function informationDetailPage({
  params: { id },
}: {
  params: { id: string };
}) {
  const create = !!(id && id === "insert");

  const res = create ? null : await selectWebsiteInfo(id);

  return (
    <>
      {create ? (
        <WebsiteInfoCreate />
      ) : (
        <WebsiteInfoUpdate data={res?.data as ResponseWebsiteInformation} />
      )}
    </>
  );
}
