"use client";

import {
  CommonCodeFindByGroupCode,
  CommonCodeResultProps,
} from "@/app/api/service/commonCodeApi";
import { UseStatus } from "@/app/api/types";
import { AdminGrid, ColumnDef } from "@/components/grid";
import SearchContainer from "@/components/layout/SearchContainer";
import { ArrayUtils, RecursiveParentType } from "@/lib";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const columnDefs: ColumnDef<
  CommonCodeResultProps & RecursiveParentType<CommonCodeResultProps>
>[] = [
  { field: "id", headerName: "NO", width: 100, cellClass: "link" },
  {
    field: "parentName",
    headerName: "대분류",
    width: 200,

    valueFormatter: (params) => {
      const recursiveData = params.data;
      return (
        (recursiveData?.groupCode !== "BUSINESS_CATEGORY_1"
          ? recursiveData?.parent?.name
          : recursiveData?.name) || ""
      );
    },
  },
  {
    field: "name",
    headerName: "중분류",
    width: 200,
    valueFormatter: (params) => {
      return (
        (params.data?.groupCode !== "BUSINESS_CATEGORY_1"
          ? params.data?.name
          : "") || ""
      );
    },
  },
  { field: "reference01", headerName: "주요 키워드" },
  {
    field: "useStatus",
    headerName: "사용 여부",
    valueFormatter(params) {
      const enable: UseStatus = "ENABLED";
      return params.value === enable ? "사용중" : "미사용";
    },
  },
  { field: "orderNumber", headerName: "순번" },
];

const findBusinessCategory = async () => {
  const res = await CommonCodeFindByGroupCode(["BUSINESS_CATEGORY"]);
  const businessCategory = res.data;

  return ArrayUtils.Data.parentStructure<CommonCodeResultProps>(
    businessCategory?.BUSINESS_CATEGORY?.[0].children || []
  );
};

const BusinessCategorySearch = () => {
  const router = useRouter();
  const [businessCategory, setBusinessCategory] = useState<
    (CommonCodeResultProps & RecursiveParentType<CommonCodeResultProps>)[]
  >([]);

  useEffect(() => {
    columnDefs[0].onCellClicked = (event) => {
      router.push(`/business-category/${event.data?.id}`);
    };

    findBusinessCategory().then(setBusinessCategory);
  }, [router]);

  return (
    <>
      <SearchContainer
        searchOnClick={(_selectValue, searchValue) => {
          findBusinessCategory()
            .then((data) =>
              ArrayUtils.Filter.multiple(
                data,
                ["name", "reference01", "parentName"],
                searchValue
              )
            )
            .then(setBusinessCategory);
        }}>
        <></>
      </SearchContainer>
      <AdminGrid rowData={businessCategory} columnDefs={columnDefs}></AdminGrid>
    </>
  );
};

export default BusinessCategorySearch;
