"use client";

import React, { useState, useEffect } from "react";
import {
  UserPlus,
  RefreshCw,
  Mail,
  Phone,
  Building2,
  Trash2,
  Edit,
} from "lucide-react";
import { NormalButton } from "@/components/buttons";
import Input from "@/components/inputs/Input";
import Select from "@/components/inputs/Select";
import {
  Counselor,
  CounselorFormData,
  CounselorSearchParams,
  NaverWorksType,
} from "../_types/counselor";
import {
  getCounselorList,
  createCounselor,
  updateCounselor,
  deleteCounselor,
} from "../_api/counselorApi";
import CounselorModal from "./CounselorModal";

const NAVER_WORKS_OPTIONS = [
  { id: "", text: "전체" },
  { id: "MAIN_OFFICE", text: "본사 (yklaw.net)" },
  { id: "PLANNING_TEAM", text: "기획팀 (ykp.kr)" },
];

const NAVER_WORKS_TYPE_LABEL: Record<NaverWorksType, string> = {
  MAIN_OFFICE: "본사",
  PLANNING_TEAM: "기획팀",
};

export const CounselorList: React.FC = () => {
  const [counselorList, setCounselorList] = useState<Counselor[]>([]);
  const [filteredList, setFilteredList] = useState<Counselor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams, setSearchParams] = useState<CounselorSearchParams>({
    searchText: "",
    type: "",
  });
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    editItem?: Counselor;
  }>({
    isOpen: false,
  });

  // 상담자 목록 조회
  const loadCounselorList = async () => {
    setIsLoading(true);
    try {
      const data = await getCounselorList();
      setCounselorList(data);
      setFilteredList(data);
    } catch (error) {
      console.error("상담자 목록 조회 실패:", error);
      alert("상담자 목록을 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCounselorList();
  }, []);

  // 검색 필터링
  useEffect(() => {
    let filtered = counselorList;

    // 통합 검색 (이름, 이메일, 전화번호)
    if (searchParams.searchText && searchParams.searchText.trim()) {
      const searchLower = searchParams.searchText.toLowerCase();
      const searchText = searchParams.searchText;
      filtered = filtered.filter(
        (item) =>
          (item.name && item.name.toLowerCase().includes(searchLower)) ||
          (item.email && item.email.toLowerCase().includes(searchLower)) ||
          (item.phone && item.phone.includes(searchText))
      );
    }

    // 타입 필터
    if (searchParams.type) {
      filtered = filtered.filter((item) => item.type === searchParams.type);
    }

    setFilteredList(filtered);
  }, [searchParams, counselorList]);

  // 검색 조건 변경
  const handleSearchChange = (
    field: keyof CounselorSearchParams,
    value: string
  ) => {
    setSearchParams((prev) => ({ ...prev, [field]: value }));
  };

  // 검색 초기화
  const handleResetSearch = () => {
    setSearchParams({
      searchText: "",
      type: "",
    });
  };

  // 모달 열기
  const handleOpenModal = (editItem?: Counselor) => {
    setModalState({
      isOpen: true,
      editItem,
    });
  };

  // 모달 닫기
  const handleCloseModal = () => {
    setModalState({
      isOpen: false,
    });
  };

  // 상담자 저장 (생성/수정)
  const handleSubmit = async (data: CounselorFormData) => {
    try {
      if (modalState.editItem) {
        await updateCounselor(modalState.editItem.id, data);
      } else {
        await createCounselor(data);
      }
      await loadCounselorList();
      handleCloseModal();
    } catch (error) {
      console.error("상담자 저장 실패:", error);
      throw error;
    }
  };

  // 상담자 삭제
  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`"${name}" 상담자를 삭제하시겠습니까?`)) {
      return;
    }

    try {
      await deleteCounselor(id);
      await loadCounselorList();
    } catch (error) {
      console.error("상담자 삭제 실패:", error);
      alert("상담자 삭제에 실패했습니다.");
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm">
      {/* 헤더 */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-heading4 font-bold text-gray-900">상담자 관리</h1>
          <div className="flex items-center gap-2">
            <NormalButton
              onClick={() => loadCounselorList()}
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
              onClick={() => handleOpenModal()}
              size="md"
              title="상담자 등록"
              className="bg-blue-600 text-white hover:bg-blue-700">
              <UserPlus size={16} />
            </NormalButton>
          </div>
        </div>

        {/* 검색 필터 */}
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Input
              type="text"
              value={searchParams.searchText || ""}
              onChange={(e) => handleSearchChange("searchText", e.target.value)}
              placeholder="이름, 이메일, 전화번호로 검색"
              className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:border-primary-500 text-body4-regular"
            />
          </div>
          <div className="w-64 border-2 border-gray-200 rounded-lg">
            <Select
              items={NAVER_WORKS_OPTIONS}
              value={searchParams.type || ""}
              onChange={(e) => handleSearchChange("type", e.target.value)}
              className="border-0"
            />
          </div>
          <NormalButton
            onClick={handleResetSearch}
            size="md"
            title="초기화"
            className="bg-gray-100 text-gray-700 hover:bg-gray-200"></NormalButton>
        </div>
      </div>

      {/* 리스트 */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw
                size={32}
                className="animate-spin text-blue-500 mx-auto mb-2"
              />
              <p className="text-gray-600">로딩 중...</p>
            </div>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <UserPlus size={48} className="text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">등록된 상담자가 없습니다.</p>
              <p className="text-sm text-gray-500 mb-4">
                상담자를 등록하여 관리를 시작하세요.
              </p>
              <NormalButton
                onClick={() => handleOpenModal()}
                size="md"
                title="상담자 등록"
                className="bg-blue-600 text-white hover:bg-blue-700">
                <UserPlus size={16} />
              </NormalButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredList.map((counselor) => (
              <div
                key={counselor.id}
                className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-blue-300 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-lg">
                        {counselor.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-body3-semi">
                        {counselor.name}
                      </h3>
                      <span className="text-body5-regular text-gray-500">
                        {NAVER_WORKS_TYPE_LABEL[counselor.type]}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleOpenModal(counselor)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="수정">
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(counselor.id, counselor.name)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="삭제">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-body4-regular text-gray-600">
                    <Mail size={14} className="text-gray-400" />
                    <span className="truncate">{counselor.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-body4-regular text-gray-600">
                    <Phone size={14} className="text-gray-400" />
                    <span>{counselor.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-body4-regular text-gray-600">
                    <Building2 size={14} className="text-gray-400" />
                    <span>{NAVER_WORKS_TYPE_LABEL[counselor.type]}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 결과 개수 표시 */}
        {!isLoading && filteredList.length > 0 && (
          <div className="mt-6 text-center">
            <p className="text-body4-regular text-gray-600">
              총{" "}
              <span className="font-bold text-blue-600">
                {filteredList.length}
              </span>
              명의 상담자가 있습니다.
            </p>
          </div>
        )}
      </div>

      {/* 모달 */}
      <CounselorModal
        isOpen={modalState.isOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        editItem={modalState.editItem}
      />
    </div>
  );
};

export default CounselorList;
