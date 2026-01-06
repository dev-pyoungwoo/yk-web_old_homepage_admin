"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NormalButton } from "@/components/buttons";
import { menuSelectByAll, ResponseMenu } from "@/app/api/service/menuApi";
import { SearchableSelect } from "./SearchableSelect";

type MenuItemDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    menuId: number;
    name: string;
    orderNumber: number;
  }) => void;
  parentId: number;
};

export const MenuItemDialog: React.FC<MenuItemDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  parentId,
}) => {
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [orderNumber, setOrderNumber] = useState(0);
  const [menuList, setMenuList] = useState<ResponseMenu[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadMenuList();
    } else {
      setMenuId(null);
      setName("");
      setOrderNumber(0);
    }
  }, [isOpen]);

  const loadMenuList = async () => {
    setIsLoading(true);
    try {
      const response = await menuSelectByAll(0, 1000, true);
      // isAdmin이 true인 메뉴만 필터링
      const adminMenus = response.data.content.filter((menu) => menu.isAdmin);
      setMenuList(adminMenus);
    } catch (error) {
      console.error("메뉴 목록 조회 실패:", error);
      alert("메뉴 목록을 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMenuChange = (selectedId: number, selectedMenu: ResponseMenu) => {
    setMenuId(selectedId);

    if (selectedMenu && !name) {
      setName(selectedMenu.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!menuId) {
      alert("메뉴를 선택해주세요.");
      return;
    }

    if (!name.trim()) {
      alert("메뉴 이름을 입력해주세요.");
      return;
    }

    onSubmit({ menuId, name, orderNumber });
    handleClose();
  };

  const handleClose = () => {
    setMenuId(null);
    setName("");
    setOrderNumber(0);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            메뉴 항목 추가
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* 내용 */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                메뉴 선택 <span className="text-red-500">*</span>
              </label>
              <SearchableSelect
                items={menuList}
                value={menuId}
                onChange={handleMenuChange}
                placeholder="메뉴를 검색하거나 선택하세요"
                disabled={isLoading}
                getLabel={(menu) => menu.name}
                getValue={(menu) => menu.id}
                getDetail={(menu) => menu.urlSlug}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                메뉴 이름 또는 URL로 검색할 수 있습니다.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                표시 이름 <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="메뉴 이름을 입력하세요"
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                관리자에게 표시될 메뉴 이름입니다.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                정렬 순서
              </label>
              <Input
                type="number"
                value={orderNumber}
                onChange={(e) => setOrderNumber(Number(e.target.value))}
                placeholder="0"
                className="w-full"
                min="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                작은 숫자가 먼저 표시됩니다.
              </p>
            </div>
          </div>

          {/* 푸터 */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-200">
            <NormalButton
              type="button"
              onClick={handleClose}
              size="md"
              title="취소"
              className="bg-gray-100 text-gray-700 hover:bg-gray-200"
            />
            <NormalButton
              type="submit"
              size="md"
              title="추가"
              className="bg-blue-600 text-white hover:bg-blue-700"
              disabled={isLoading}
              onClick={handleSubmit}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
