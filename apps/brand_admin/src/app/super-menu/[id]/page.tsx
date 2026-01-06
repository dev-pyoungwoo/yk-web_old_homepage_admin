import MenuCreate from "@/app/super-menu/components/MenuCreate";
import { ResponseMenu, selectMenu } from "@/app/api/service/menuApi";
import MenuUpdate from "@/app/super-menu/components/MenuUpdate";

export default async function menuDetailPage({
  params: { id },
}: {
  params: { id: string };
}) {
  const create = !!(id && id === "insert");

  const res = create ? null : await selectMenu(id);

  return (
    <>
      {create ? (
        <MenuCreate />
      ) : (
        <MenuUpdate data={res?.data as ResponseMenu} />
      )}
    </>
  );
}
