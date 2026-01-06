import * as React from "react";
import MappingCreateForm from "@/app/admin/menu/mapping/[id]/MappingCreateForm";
import MappingUpdateForm from "@/app/admin/menu/mapping/[id]/MappingUpdateForm";
import { selectMenuMapping } from "@/app/api/service/admin/menuMapping";

interface MappingFormPageProps {
  params: Promise<{ id: string }>;
}

export default async function MappingFormPage({
  params,
}: MappingFormPageProps) {
  const { id } = await params;
  const mappingList = (await selectMenuMapping()).data;
  if (id === "new") {
    return <MappingCreateForm dataList={mappingList} />;
  } else {
    const data = mappingList.find((item) => item.id === Number(id));
    console.log("data", data);
    if (!data) throw new Error("Mapping not found");

    return <MappingUpdateForm data={data} dataList={mappingList} />;
  }
}
