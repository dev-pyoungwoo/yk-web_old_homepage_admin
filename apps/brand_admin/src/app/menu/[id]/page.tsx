"use client";

import UserMenuSelect from "@/app/menu/components/UserMenuSelect";
import { CenterOptionsWithoutAll } from "@/app/api/service/centerInformationApi";
import {
  filterTopLevelMenus,
  toUserMenuOption,
  userMenuSelectByAll,
} from "@/app/api/service/userMenuApi";
import { menuSelectByClientOption } from "@/app/api/service/menuApi";
import React, { useEffect, useState } from "react";
import { DataType } from "@/components/inputs";
import { ResponseUserMenu } from "@/app/api/service/userMenuApi";
import { useParams } from "next/navigation";
import LoadingBar from "@/app/components/search/LoadingBar";

export default function UserMenu() {
  const params = useParams();
  const id = params.id as string;

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [centerData, setCenterData] = useState<DataType[]>([]);
  const [userMenu, setUserMenu] = useState<ResponseUserMenu[]>([]);
  const [superMenu, setSuperMenu] = useState<DataType[]>([]);
  const [parentOptions, setParentOptions] = useState<DataType[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 센터 정보 가져오기
        const centerOptions = await CenterOptionsWithoutAll();
        setCenterData(centerOptions);

        // 사용자 메뉴 가져오기
        const userMenuRes = await userMenuSelectByAll(id);
        const filteredUserMenu = filterTopLevelMenus(userMenuRes.data);
        setUserMenu(filteredUserMenu || []);

        // 부모 메뉴 옵션 가져오기
        const parentMenuOptions = toUserMenuOption(userMenuRes.data);
        setParentOptions(parentMenuOptions || []);

        // 슈퍼 메뉴 가져오기
        const superMenuOptions = await menuSelectByClientOption(id);
        setSuperMenu(superMenuOptions || []);
      } catch (error) {
        console.error("데이터 로딩 중 오류 발생:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  if (isLoading) {
    return (
      <LoadingBar
        isLoading={isLoading}
        variant={"wave"}
        size={"lg"}
        color={"success"}
        position={"fixed"}
        backdrop={true}
        text={"데이터를 불러오는 중입니다."}
      />
    );
  }

  return (
    <UserMenuSelect
      centerOptions={centerData}
      data={userMenu}
      superMenuOptions={superMenu}
      parentOptions={parentOptions}
      centerId={id}
    />
  );
}
