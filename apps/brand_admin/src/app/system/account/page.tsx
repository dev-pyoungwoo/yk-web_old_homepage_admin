import { cookies } from "next/headers";
import SearchLayout from "../_component/SearchLayout";

const AccountPage = async () => {
  const token = (await cookies()).get("access_token")?.value;
  const response = await fetch(
    process.env.API_BASE_URL + "/system/v1/account",
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  const data = (await response.json()).data;

  return <SearchLayout title={"관리자 계정 관리"} data={data}></SearchLayout>;
};

export default AccountPage;
