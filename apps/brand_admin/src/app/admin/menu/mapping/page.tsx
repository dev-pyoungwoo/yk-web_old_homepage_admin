"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import TitleBox from "@/components/box/TitleBox";
import Link from "next/link";
import { InfoButton } from "@/components/buttons";
import primary_plus from "../../../../../public/icon/circle-plus-primary.svg";
import {
  MenuMappingResponse,
  selectMenuMapping,
} from "@/app/api/service/admin/menuMapping";
import TreeAdminGrid from "@/components/grid/TreeAdminGrid";
import { ColumnDef } from "@/components/grid";
import { ValueFormatterParams } from "ag-grid-community";
const columnDefs: ColumnDef<MenuMappingResponse>[] = [
  {
    field: "id",
    headerName: "No",
  },
  {
    field: "groupName",
    cellClass: "link",
    headerName: "그룹명",
    cellRenderer: (params: ValueFormatterParams) => (
      <Link
        href={`/admin/menu/mapping/${params.data.id}`}
        className="text-blue-500">
        {params.value}
      </Link>
    ),
  },
  { field: "menuName", headerName: "메뉴명" }, //테이블 헤드명 같이 쓰임 개선 필요
];

const AdminMenuMappingList = () => {
  const [filterDataList, setFilterDataList] = useState<MenuMappingResponse[]>(
    []
  );

  useEffect(() => {
    Promise.all([selectMenuMapping()]).then(([mappingResponse]) => {
      const mappings = mappingResponse.data as MenuMappingResponse[];
      setFilterDataList(mappings.filter((item) => item.parentId === null)); //폴더이면 순서가 맨뒤로 이동되야함ㄴ
      console.log("mappings", mappings);
    });
  }, []);

  return (
    <>
      <TitleBox title={"메뉴-그룹 매핑 리스트"}>
        <Link href={"/admin/menu/mapping/new"}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <TreeAdminGrid
        rowData={filterDataList}
        columnDefs={columnDefs}
        collapseField={"menuName"}
        autoSizing={true}
      />
    </>
  );
};

export default AdminMenuMappingList;
