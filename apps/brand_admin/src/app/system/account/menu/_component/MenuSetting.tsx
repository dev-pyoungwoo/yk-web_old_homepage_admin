"use client";

import React, { useState, useEffect } from "react";
import { FolderPlus, RefreshCw, AlertCircle } from "lucide-react";
import { NormalButton } from "@/components/buttons";
import { MenuTreeItem } from "./MenuTreeItem";
import { MenuFolderDialog } from "./MenuFolderDialog";
import { MenuItemDialog } from "./MenuItemDialog";
import {
  AuthMenu,
  getAuthMenuList,
  createMenuFolder,
  createMenuItem,
  updateAuthMenu,
  deleteAuthMenu,
} from "../_api/authMenuApi";
import { sortMenuTree } from "../_utils/sortMenuTree";

type MenuSettingProps = {
  authAccountId: number;
  accountName?: string;
};

export const MenuSetting: React.FC<MenuSettingProps> = ({
  authAccountId,
  accountName,
}) => {
  const [menuList, setMenuList] = useState<AuthMenu[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 다이얼로그 상태
  const [folderDialog, setFolderDialog] = useState<{
    isOpen: boolean;
    parentId: number | null;
    editItem?: AuthMenu;
  }>({
    isOpen: false,
    parentId: null,
  });

  const [menuItemDialog, setMenuItemDialog] = useState<{
    isOpen: boolean;
    parentId: number;
  }>({
    isOpen: false,
    parentId: 0,
  });

  // 메뉴 목록 조회
  const loadMenuList = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAuthMenuList(authAccountId);
      // orderNumber 기준으로 정렬
      const sortedData = sortMenuTree(data);
      setMenuList(sortedData);
    } catch (err) {
      setError("메뉴 목록을 불러오는데 실패했습니다.");
      console.error("메뉴 목록 조회 실패:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMenuList();
  }, [authAccountId]);

  // 폴더 생성/수정
  const handleFolderSubmit = async (data: {
    name: string;
    orderNumber: number;
  }) => {
    try {
      if (folderDialog.editItem) {
        // 수정
        await updateAuthMenu({
          authAccountId,
          adminMenuId: folderDialog.editItem.id,
          name: data.name,
          parentId: folderDialog.editItem.parentId,
          orderNumber: data.orderNumber,
        });
      } else {
        // 생성
        await createMenuFolder({
          authAccountId,
          name: data.name,
          parentId: folderDialog.parentId,
          orderNumber: data.orderNumber,
        });
      }
      await loadMenuList();
    } catch (error) {
      console.error("폴더 처리 실패:", error);
      alert("폴더 처리에 실패했습니다.");
    }
  };

  // 메뉴 항목 추가
  const handleMenuItemSubmit = async (data: {
    menuId: number;
    name: string;
    orderNumber: number;
  }) => {
    try {
      await createMenuItem({
        authAccountId,
        parentId: menuItemDialog.parentId,
        menuId: data.menuId,
        name: data.name,
        orderNumber: data.orderNumber,
      });
      await loadMenuList();
    } catch (error) {
      console.error("메뉴 항목 추가 실패:", error);
      alert("메뉴 항목 추가에 실패했습니다.");
    }
  };

  // 메뉴 수정
  const handleEdit = (item: AuthMenu) => {
    setFolderDialog({
      isOpen: true,
      parentId: item.parentId,
      editItem: item,
    });
  };

  // 메뉴 삭제
  const handleDelete = async (item: AuthMenu) => {
    if (!confirm(`"${item.name}"을(를) 삭제하시겠습니까?`)) {
      return;
    }

    try {
      await deleteAuthMenu(authAccountId, item.id);
      await loadMenuList();
    } catch (error) {
      console.error("메뉴 삭제 실패:", error);
      alert("메뉴 삭제에 실패했습니다.");
    }
  };

  // 폴더 추가 다이얼로그 열기
  const handleAddFolder = (parentId: number | null) => {
    setFolderDialog({
      isOpen: true,
      parentId,
    });
  };

  // 메뉴 항목 추가 다이얼로그 열기
  const handleAddMenuItem = (parentId: number) => {
    setMenuItemDialog({
      isOpen: true,
      parentId,
    });
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm">
      {/* 헤더 */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">메뉴 설정</h2>
            {accountName && (
              <p className="text-sm text-gray-600 mt-1">
                관리자: <span className="font-medium">{accountName}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <NormalButton
              onClick={() => loadMenuList()}
              size="md"
              title="새로고침"
              className="bg-gray-100 text-gray-700 hover:bg-gray-200"
              disabled={isLoading}>
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
            </NormalButton>
            <NormalButton
              onClick={() => handleAddFolder(null)}
              size="md"
              title="루트 폴더 추가"
              className="bg-blue-600 text-white hover:bg-blue-700">
              <FolderPlus size={16} />
            </NormalButton>
          </div>
        </div>
      </div>

      {/* 내용 */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading && !menuList.length ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw
                size={32}
                className="animate-spin text-blue-500 mx-auto mb-2"
              />
              <p className="text-gray-600">로딩 중...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <AlertCircle size={32} className="text-red-500 mx-auto mb-2" />
              <p className="text-red-600">{error}</p>
              <NormalButton
                onClick={() => loadMenuList()}
                size="md"
                title="다시 시도"
                className="mt-4 bg-blue-600 text-white hover:bg-blue-700"
              />
            </div>
          </div>
        ) : menuList.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <FolderPlus size={48} className="text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">할당된 메뉴가 없습니다.</p>
              <p className="text-sm text-gray-500 mb-4">
                루트 폴더를 추가하여 메뉴 구조를 만들어보세요.
              </p>
              <NormalButton
                onClick={() => handleAddFolder(null)}
                size="md"
                title="루트 폴더 추가"
                className="bg-blue-600 text-white hover:bg-blue-700">
                <FolderPlus size={16} />
              </NormalButton>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {menuList.map((item) => (
              <MenuTreeItem
                key={item.id}
                item={item}
                level={0}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAddFolder={handleAddFolder}
                onAddMenuItem={handleAddMenuItem}
              />
            ))}
          </div>
        )}
      </div>

      {/* 폴더 다이얼로그 */}
      <MenuFolderDialog
        isOpen={folderDialog.isOpen}
        onClose={() => setFolderDialog({ isOpen: false, parentId: null })}
        onSubmit={handleFolderSubmit}
        parentId={folderDialog.parentId}
        editItem={folderDialog.editItem}
      />

      {/* 메뉴 항목 다이얼로그 */}
      <MenuItemDialog
        isOpen={menuItemDialog.isOpen}
        onClose={() => setMenuItemDialog({ isOpen: false, parentId: 0 })}
        onSubmit={handleMenuItemSubmit}
        parentId={menuItemDialog.parentId}
      />
    </div>
  );
};

export default MenuSetting;
