"use client";
import TitleBox from "@/components/box/TitleBox";
import { AdminGrid, ColumnDef } from "@/components/grid";
import SearchContainer from "@/components/layout/SearchContainer";
import { deleteRender, useAccountMenuMoveRender } from "../_lib/clientAction";
import Link from "next/link";
import { InfoButton } from "@/components/buttons";
import primary_plus from "public/icon/circle-plus-primary.svg";

type Props<T> = {
  title: string;
  data: T[];
};

const SearchLayout = <T extends object>({ title, data }: Props<T>) => {
  const columnDefs = [
    { field: "id", headerName: "ID", width: 100 },
    { field: "name", headerName: "이름" },
    { field: "email", headerName: "이메일" },
    { field: "role", headerName: "권한" },
    { field: "비밀번호 초기화", cellRenderer: deleteRender },
    { field: "메뉴 등록", cellRenderer: useAccountMenuMoveRender() },
  ];

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={title}>
        <Link href={"/system/account/form"}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <SearchContainer>{""}</SearchContainer>
      <AdminGrid<T>
        rowData={data}
        columnDefs={columnDefs as ColumnDef<T>[]}
        pagination={{ limit: 5, total: data.length }}
      />
    </>
  );
};

export default SearchLayout;
