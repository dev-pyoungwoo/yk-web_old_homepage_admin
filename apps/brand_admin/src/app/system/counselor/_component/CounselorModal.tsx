"use client";

import React, { useState, useEffect } from "react";
import BackdropLayout from "@/components/layout/BackdropLayout";
import Input from "@/components/inputs/Input";
import Select from "@/components/inputs/Select";
import { NormalButton } from "@/components/buttons";
import {
  Counselor,
  CounselorFormData,
  NaverWorksType,
} from "../_types/counselor";

type CounselorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CounselorFormData) => Promise<void>;
  editItem?: Counselor;
};

const NAVER_WORKS_OPTIONS = [
  { id: "MAIN_OFFICE", text: "본사 (yklaw.net)" },
  { id: "PLANNING_TEAM", text: "기획팀 (ykp.kr)" },
];

const EMAIL_DOMAINS: Record<NaverWorksType, string> = {
  MAIN_OFFICE: "@yklaw.net",
  PLANNING_TEAM: "@ykp.kr",
};

export const CounselorModal: React.FC<CounselorModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editItem,
}) => {
  const [formData, setFormData] = useState<CounselorFormData>({
    name: "",
    email: "",
    phone: "",
    type: "MAIN_OFFICE",
  });
  const [emailPrefix, setEmailPrefix] = useState("");
  const [errors, setErrors] = useState<
    Partial<Record<keyof CounselorFormData, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editItem) {
      setFormData({
        name: editItem.name,
        email: editItem.email,
        phone: editItem.phone,
        type: editItem.type,
      });
      // 이메일에서 @ 앞부분 추출
      const prefix = editItem.email.split("@")[0];
      setEmailPrefix(prefix);
    } else {
      setFormData({
        name: "",
        email: "",
        phone: "",
        type: "MAIN_OFFICE",
      });
      setEmailPrefix("");
    }
    setErrors({});
  }, [editItem, isOpen]);

  const handleChange = (
    field: keyof CounselorFormData,
    value: string | NaverWorksType
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleEmailPrefixChange = (value: string) => {
    setEmailPrefix(value);
    const domain = EMAIL_DOMAINS[formData.type];
    setFormData((prev) => ({ ...prev, email: value + domain }));
    setErrors((prev) => ({ ...prev, email: "" }));
  };

  const handleNaverWorksTypeChange = (value: string) => {
    const type = value as NaverWorksType;
    const domain = EMAIL_DOMAINS[type];
    setFormData((prev) => ({
      ...prev,
      type: type,
      email: emailPrefix + domain,
    }));
    setErrors((prev) => ({ ...prev, type: "" }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CounselorFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "이름을 입력해주세요.";
    }

    if (!emailPrefix.trim()) {
      newErrors.email = "이메일을 입력해주세요.";
    } else if (!/^[a-zA-Z0-9._-]+$/.test(emailPrefix)) {
      newErrors.email = "올바른 이메일 형식이 아닙니다.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "전화번호를 입력해주세요.";
    } else if (!/^[0-9-]+$/.test(formData.phone)) {
      newErrors.phone = "전화번호는 숫자와 하이픈(-)만 입력 가능합니다.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error("상담자 저장 실패:", error);
      alert("상담자 저장에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BackdropLayout
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="xl"
      closeOnBackdropClick={false}>
      <div className="p-8">
        <h2 className="text-heading5 text-gray-900 mb-6">
          {editItem ? "상담자 수정" : "상담자 등록"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 이름 */}
          <div>
            <label
              htmlFor="name"
              className="block text-body4-semi text-gray-700 mb-2">
              이름 <span className="text-red-500">*</span>
            </label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="이름을 입력하세요"
              className={`w-full px-4 py-2.5 border-2 rounded-lg text-body4-regular ${
                errors.name
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-200 focus:border-primary-500"
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-body5-regular text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          {/* 네이버웍스 타입 */}
          <div>
            <label
              htmlFor="type"
              className="block text-body4-semi text-gray-700 mb-2">
              네이버웍스 타입 <span className="text-red-500">*</span>
            </label>
            <div className="border-2 border-gray-200 rounded-lg">
              <Select
                id="type"
                items={NAVER_WORKS_OPTIONS}
                value={formData.type}
                onChange={(e) => handleNaverWorksTypeChange(e.target.value)}
                size="sm"
                className="border-0"
              />
            </div>
            {errors.type && (
              <p className="mt-1.5 text-body5-regular text-red-600">
                {errors.type}
              </p>
            )}
          </div>

          {/* 이메일 */}
          <div>
            <label
              htmlFor="email"
              className="block text-body4-semi text-gray-700 mb-2">
              이메일 <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <Input
                id="email"
                type="text"
                value={emailPrefix}
                onChange={(e) => handleEmailPrefixChange(e.target.value)}
                placeholder="이메일 아이디"
                className={`flex-1 px-4 py-2.5 border-2 rounded-lg text-body4-regular ${
                  errors.email
                    ? "border-red-300 focus:border-red-500"
                    : "border-gray-200 focus:border-primary-500"
                }`}
              />
              <span className="text-gray-600 font-medium text-body4-regular">
                {EMAIL_DOMAINS[formData.type]}
              </span>
            </div>
            {errors.email && (
              <p className="mt-1.5 text-body5-regular text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          {/* 전화번호 */}
          <div>
            <label
              htmlFor="phone"
              className="block text-body4-semi text-gray-700 mb-2">
              전화번호 <span className="text-red-500">*</span>
            </label>
            <Input
              id="phone"
              type="text"
              value={formData.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="010-1234-5678"
              className={`w-full px-4 py-2.5 border-2 rounded-lg text-body4-regular ${
                errors.phone
                  ? "border-red-300 focus:border-red-500"
                  : "border-gray-200 focus:border-primary-500"
              }`}
            />
            {errors.phone && (
              <p className="mt-1.5 text-body5-regular text-red-600">
                {errors.phone}
              </p>
            )}
          </div>

          {/* 버튼 */}
          <div className="flex gap-3 pt-4">
            <NormalButton
              type="button"
              onClick={onClose}
              size="md"
              title="취소"
              className="flex-1 bg-gray-100 text-gray-700 hover:bg-gray-200"
              disabled={isSubmitting}
            />
            <NormalButton
              type="submit"
              size="md"
              title={editItem ? "수정" : "등록"}
              className="flex-1 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-300"
              disabled={isSubmitting}
              onClick={handleSubmit}
            />
          </div>
        </form>
      </div>
    </BackdropLayout>
  );
};

export default CounselorModal;
