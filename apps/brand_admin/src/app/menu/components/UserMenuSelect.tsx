"use client";

import React, { useCallback, useEffect, useState } from "react";
import TitleBox from "@/components/box/TitleBox";
import { useMessageStore } from "@/store/MessageStore";
import { DataType, Select } from "@/components/inputs";
import { ColumnDef } from "@/components/grid";
import {
  ResponseUserMenu,
  userMenuDelete,
} from "@/app/api/service/userMenuApi";
import { ArrayUtils } from "@/lib";
import TreeAdminGrid from "@/components/grid/TreeAdminGrid";
import TabbedMenuContainer from "@/app/menu/components/TabbedMenuContainer";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import { useRouter } from "next/navigation";

const getInitialUserMenu = (center: string): ResponseUserMenu => ({
  id: 0,
  name: "",
  title: "",
  status: "DISABLED",
  orderNumber: 0,
  parentId: 0,
  centerSeq: Number(center),
  keywords: "",
  urlSlug: "",
});

// 테이블 필드
const columnDefs: ColumnDef<ResponseUserMenu>[] = [
  {
    field: "name",
    headerName: "메뉴 이름",
    width: 250,
    sortable: false,
  },
  {
    field: "menu",
    headerName: "urlSlug",
    valueFormatter: ({ value }) => {
      return value !== null ? value.urlSlug : "";
    },
    sortable: false,
  },
  {
    field: "status",
    headerName: "상태",
    cellRenderer: (params: { value: string }): string => {
      return params.value === "ENABLED" ? "사용" : "미사용";
    },
    sortable: false,
  },
];

type Props = {
  centerOptions: DataType[];
  data: ResponseUserMenu[];
  superMenuOptions: DataType[];
  parentOptions: DataType[];
  centerId?: string;
};

const UserMenuSelect = ({
  centerOptions,
  data,
  superMenuOptions,
  parentOptions,
  centerId,
}: Props) => {
  const [filterData, setFilterData] = useState<ResponseUserMenu[]>(data);
  const [userMenu, setUserMenu] = useState<ResponseUserMenu>();
  const [parentMenu] = useState<DataType[]>(parentOptions);
  const [superMenu] = useState<DataType[]>(superMenuOptions);
  const [centerSeq] = useState<string>(
    centerId ?? (centerOptions[0]?.id as string)
  );
  const { actions } = useMessageStore();
  const [editMode, setEditMode] = useState<boolean>(false);

  // next router 를 위한 호출
  const router = useRouter();

  /** 센터 변경 HANDLER */
  const handleCenterChange = async (data: {
    target: { value: string };
  }): Promise<void> => {
    if (editMode) {
      actions.confirm("작성 중인 내용이 있습니다. 이동하시겠습니까?", () => {
        router.push(`/menu/${data.target.value}`);
      });
    } else {
      router.push(`/menu/${data.target.value}`);
    }
  };

  /** 메뉴 초기화 (신규 등록 모드) */
  const resetMenuForm = () => {
    setEditMode(false);
    setUserMenu(getInitialUserMenu(centerSeq));
  };

  /** ROW CLICK HANDLER */
  const handleRowClick = useCallback(
    (event: ResponseUserMenu) => {
      if (editMode) {
        actions.confirm("작성 중인 내용이 있습니다. 이동하시겠습니까?", () => {
          setEditMode(false);
          setUserMenu(event);
        });
      } else {
        setEditMode(false);
        setUserMenu(event);
      }
    },
    [setUserMenu, editMode, actions]
  );

  // DELETE API
  const handleDelete = useCallback(
    async (data: { id: number }[]) => {
      const seqList = data.map((item) => item.id);
      if (!seqList.length) return;

      // 삭제 확인 후 API 호출
      actions.confirm("삭제 하시겠습니까?", async () => {
        const res = await userMenuDelete(seqList, centerSeq); // API 호출
        if (res.code === 204) {
          location.reload(); // 데이터 갱신
        }
      });
    },
    [actions]
  );

  return (
    <div className={`flex flex-col gap-[2rem]`}>
      {/* 상단 타이틀 및 등록버튼 */}
      <TitleBox title={"메뉴 관리"} />
      <div className={`flex gap-[6rem] p-[2rem] w-full`}>
        <div className={`flex flex-col gap-[2rem] w-1/2 self-start`}>
          <div className={`flex justify-between gap-[2rem]`}>
            <Select
              className={`flex-1`}
              items={centerOptions}
              name={"centerType"}
              defaultValue={centerSeq}
              onChange={handleCenterChange}
            />
            <PrimaryButton title={"신규 메뉴 등록"} onClick={resetMenuForm} />
          </div>

          {/* 홈페이지 정보 데이터 테이블 */}
          <div>
            <TreeAdminGrid<ResponseUserMenu>
              rowData={filterData}
              columnDefs={columnDefs}
              collapseField={"name"}
              onRowClick={handleRowClick}
              onDelete={(data) => handleDelete(data as { id: number }[])}
              onSortChange={(sortType) => {
                const mapping = {
                  NAME: "name",
                  ORDER: "orderNumber",
                  GRADE: undefined,
                  TEST: undefined,
                  OTHER: undefined,
                };

                const sortKey = mapping[sortType] as keyof ResponseUserMenu;
                if (sortKey === undefined) return;

                const sortedData = ArrayUtils.Sort.single(
                  filterData,
                  sortKey,
                  "asc"
                ).map((item) => ({ ...item }));

                setFilterData(sortedData);
              }}
            />
          </div>
        </div>
        <div className={`w-1/2 self-start h-[60rem] gap-[2rem] sticky`}>
          <div className={` overflow-y-auto rounded-2xl`}>
            <TabbedMenuContainer
              superMenu={superMenu}
              parent={parentMenu}
              initData={userMenu}
              setEditMode={setEditMode}
              centerSeq={centerSeq}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserMenuSelect;
