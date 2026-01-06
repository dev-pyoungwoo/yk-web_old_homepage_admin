"use client";

import SearchContainer from "@/components/layout/SearchContainer";
import {
  CommonCodeResultProps,
  CommonCodeSelect,
} from "@/app/api/service/commonCodeApi";
import React, { useEffect, useState } from "react";
import { AdminGrid, ColumnDef } from "@/components/grid";
import { useRouter } from "next/navigation";
import { ArrayUtils } from "@/lib/arrayUtils";
import { TitleBox } from "@/components/box";
import Link from "next/link";
import { InfoButton } from "@/components/buttons/";
import primary_plus from "../../../public/icon/circle-plus-primary.svg";
import TreeAdminGrid from "@/components/grid/TreeAdminGrid";

const columnDefs: ColumnDef<CommonCodeResultProps>[] = [
  {
    field: "id",
    cellClass: "link",
    width: 70,
  },
  { field: "name" },
  { field: "code" },
  { field: "groupCode", width: 300 },
  { field: "orderNumber" },
  { field: "description" },
  { field: "useStatus" },
  { field: "parentId", width: 100 },
];

const getDynamicFields = (columnDefs: ColumnDef<CommonCodeResultProps>[]) => {
  return columnDefs.map((item) => ({ id: item.field, text: item.field }));
};

const CommonCode = () => {
  const [filterData, setFilterData] = useState<CommonCodeResultProps[]>([]);
  const [filterCondition, setFilterCondition] = useState<{
    fieldName: keyof CommonCodeResultProps | undefined;
    searchValue: string | undefined;
  }>({ fieldName: undefined, searchValue: undefined });
  const router = useRouter();

  useEffect(() => {
    columnDefs[0].onCellClicked = (event) => {
      router.push(`/common-code/${event.data?.id}`);
    };

    CommonCodeSelect()
      .then((res) => res.data)
      .then((codes) => {
        console.log(codes);
        // number 타입(Long) 객체만 filter : ENUM 미노출
        codes = codes.filter(
          (item) => typeof item.id === "number" && item.parentId === null
        );

        if (filterCondition.fieldName && filterCondition.searchValue) {
          codes = ArrayUtils.Filter.single(
            codes,
            filterCondition.fieldName,
            filterCondition.searchValue
          );
        }
        setFilterData(
          ArrayUtils.Sort.multiple(codes, [
            // { key: "groupCode", order: "asc" },
            { key: "id", order: "desc" },
          ])
        );
      });
  }, [filterCondition.fieldName, filterCondition.searchValue, router]);

  return (
    <>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"공통 코드 관리"}>
        <Link href={"/common-code/new"}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <SearchContainer
        data={getDynamicFields(columnDefs)}
        searchOnClick={(fieldName, searchValue) => {
          setFilterCondition({
            fieldName: fieldName as keyof CommonCodeResultProps,
            searchValue,
          });
        }}>
        {""}
      </SearchContainer>
      <TreeAdminGrid
        rowData={filterData}
        columnDefs={columnDefs}
        collapseField={"name"}
        onSortChange={(sortType) => {
          const mapping = {
            NAME: "name",
            ORDER: "orderNumber",
            GRADE: undefined,
            TEST: undefined,
            OTHER: undefined,
          };

          const sortKey = mapping[sortType] as keyof CommonCodeResultProps;
          if (sortKey === undefined) return;

          const sortedData = ArrayUtils.Sort.single(
            filterData,
            sortKey,
            "asc"
          ).map((item) => ({ ...item }));

          setFilterData(sortedData);
        }}
      />
    </>
  );
};

export default CommonCode;
