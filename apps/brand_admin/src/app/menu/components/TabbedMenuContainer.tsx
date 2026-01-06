"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { ToggleSwitch } from "@/components/buttons";
import { DataType, Select } from "@/components/inputs";
import {
  ResponseUserMenu,
  SaveUserMenu,
  userMenuCreate,
  userMenuUpdate,
} from "@/app/api/service/userMenuApi";
import useForm from "@/hooks/useForm";
import { transformToSaveUserMenu } from "@/app/menu/utils";
import MultiInputBox from "@/components/inputs/MultiInputBox";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import { useMessageStore } from "@/store/MessageStore";
import { isNotModify } from "@/lib";

export type TabbedMenuContainerProps = {
  superMenu: DataType[];
  parent: DataType[];
  initData?: ResponseUserMenu;
  setEditMode: (mode: boolean) => void;
  centerSeq: string;
};

const tabs = [
  { key: "menu", label: "메뉴" },
  { key: "keywords", label: "추천 키워드" },
];

const TabbedMenuContainer = ({
  superMenu,
  parent,
  initData,
  setEditMode,
  centerSeq,
}: TabbedMenuContainerProps) => {
  const { actions: handleMessage } = useMessageStore();
  const [tab, setTab] = useState("menu");
  const saveUserMenu = transformToSaveUserMenu(initData as ResponseUserMenu);
  const [superMenuOptions] = useState<DataType[]>(superMenu);
  const [parentOptions] = useState<DataType[]>(parent);

  const [initialValues, setInitialValues] =
    useState<SaveUserMenu>(saveUserMenu);

  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
    setValues,
  } = useForm<SaveUserMenu>(saveUserMenu as SaveUserMenu);

  /** 추천검색어 목록 */
  const [items, setItems] = useState<string[]>(
    initData?.keywords ? JSON.parse(initData.keywords as string) : []
  );

  const handleItemsChange = (newItems: string[]) => {
    setItems(newItems);
    handlePropValueChange("keywords", JSON.stringify(newItems));
  };

  /* initData 관련 처리 */
  useEffect(() => {
    if (!initData) return;

    try {
      // 데이터 변환 및 상태 설정
      const newSaveUserMenu = transformToSaveUserMenu(initData);
      setValues(newSaveUserMenu);
      setInitialValues(newSaveUserMenu);

      // 키워드 파싱 및 설정
      if (newSaveUserMenu?.keywords) {
        const parsedKeywords = JSON.parse(newSaveUserMenu.keywords);
        setItems(Array.isArray(parsedKeywords) ? parsedKeywords : []);
      } else {
        setItems([]);
      }

      // 메뉴 탭 초기화
      setTab("menu");
    } catch (error) {
      console.error("메뉴 데이터 처리 중 오류 발생:", error);
      setItems([]);
    }
  }, [initData, setValues]);

  /* 수정사항 발생 시 editMode ture */
  useEffect(() => {
    const shouldBeEditMode = !(
      initialValues && isNotModify(initialValues, searchCode)
    );
    setEditMode(shouldBeEditMode);
  }, [searchCode]);

  /** 메뉴 등록 SUBMIT */
  const handleSave = useCallback(
    async (data: SaveUserMenu) => {
      if (data?.id) {
        try {
          await userMenuUpdate(data, data.id, centerSeq);
          location.reload();
        } catch (error) {
          console.error("수정 중 오류 발생:", error);
        }
      } else {
        try {
          await userMenuCreate(data, centerSeq);
          location.reload();
        } catch (error) {
          console.error("등록 중 오류 발생:", error);
        }
      }
    },
    [initData]
  );

  /** 저장 버튼 handler */
  const performAction = useCallback(async () => {
    const message =
      (searchCode?.id ?? 0) > 0 ? "수정하시겠습니까?" : "저장하시겠습니까?";
    handleMessage.confirm(message, () => {
      handleSave(searchCode);
    });
  }, [searchCode, handleSave]);

  return (
    <>
      <div className="w-full h-full bg-white text-black shadow border border-gray-200 rounded-2xl overflow-hidden border-solid ">
        {/* 탭 헤더 */}
        <div className="flex border-b px-4 py-2 bg-gray-100 text-black">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={`px-4 py-2 text-3xl font-medium rounded-t border-b-2 transition-colors duration-150 ${
                tab === t.key
                  ? "border-blue-500 text-blue-600 "
                  : "border-transparent text-gray-600 hover:text-black"
              }`}
              onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* 탭 콘텐츠 */}
        <div className="p-6 bg-white text-black text-2xl">
          {tab === "menu" && (
            <div className="space-y-[2rem] py-[1rem]">
              {/* 사용 여부 */}
              <div className="flex items-center gap-4">
                <label className="w-40 text-gray-800">사용 여부</label>
                <ToggleSwitch
                  disabled={false}
                  isSelected={searchCode?.status}
                  onToggle={(data: string | boolean) => {
                    handlePropValueChange("status", data as string);
                  }}
                />
              </div>

              {/* 메뉴(Super) */}
              <div className="flex items-center gap-4">
                <label className="w-40 text-gray-800">메뉴(Super)</label>
                {!initData?.id ? (
                  <Select
                    className={`flex-1`}
                    items={superMenuOptions}
                    name={"menuSeq"}
                    onChange={(data) => {
                      handlePropValueChange("menuSeq", data.target.value);
                    }}
                  />
                ) : (
                  <>
                    <Input
                      type="hidden"
                      name={"menuSeq"}
                      value={searchCode?.menuSeq}
                    />
                    <Input
                      type="text"
                      className="flex-1 border border-gray-300 px-3 py-2 rounded bg-white text-black"
                      value={initData?.menu?.name || "카테고리"}
                      disabled={true}
                    />
                  </>
                )}
              </div>

              {/* 부모 메뉴 */}
              <div className="flex items-center gap-4">
                <label className="w-40 text-gray-800">부모 메뉴</label>

                <Select
                  className={`flex-1`}
                  items={parentOptions}
                  value={searchCode?.parentId || ""}
                  name={"parentId"}
                  disabled={!!searchCode?.id}
                  onChange={(data) =>
                    handlePropValueChange("parentId", data.target.value)
                  }
                />
              </div>

              {/* 커스텀 이름 */}
              <div className="flex items-center gap-4">
                <label className="w-40 text-gray-800">메뉴 이름</label>
                <Input
                  type="text"
                  className="flex-1 border border-gray-300 px-3 py-2 rounded bg-white text-black"
                  placeholder="메뉴 이름 입력"
                  name={"name"}
                  value={searchCode?.name}
                  onChange={handleChange}
                />
              </div>

              {/* 커스텀 url_slug */}
              <div className="flex items-center gap-4">
                <label className="w-40 text-gray-800">메뉴 url</label>
                <Input
                  type="text"
                  className="flex-1 border border-gray-300 px-3 py-2 rounded bg-white text-black"
                  placeholder="메뉴 url 입력"
                  name={"urlSlug"}
                  value={searchCode?.urlSlug || ""}
                  onChange={handleChange}
                />
              </div>

              {/* 노출 순서 */}
              <div className="flex items-center gap-4">
                <label className="w-40 text-gray-800">노출 순서</label>
                <Input
                  type="number"
                  className="flex-1 border border-gray-300 px-3 py-2 rounded bg-white text-black"
                  placeholder="숫자 입력"
                  min="1"
                  name={"orderNumber"}
                  value={searchCode?.orderNumber || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          {tab === "keywords" && (
            <div>
              <div className="text-gray-600 mb-2 pt-[1rem]">
                영문 추천 키워드 입력
              </div>
              <MultiInputBox items={items} onItemsChange={handleItemsChange} />
            </div>
          )}
        </div>
      </div>

      {/* 등록 버튼 */}
      <div className="flex justify-end pt-[2rem]">
        <PrimaryButton
          className="px-5 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          title={`${initData?.id ? "수정" : "등록"}`}
          onClick={performAction}
        />
      </div>
    </>
  );
};

export default TabbedMenuContainer;
