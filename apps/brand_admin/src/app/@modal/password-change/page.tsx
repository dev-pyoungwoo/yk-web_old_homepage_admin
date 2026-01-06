"use client";

import BackdropLayout from "@/components/layout/BackdropLayout";
import { getAccessToken } from "@/util/authUtils";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { changePassword } from "./_lib/api";

type PasswordFormData = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type ValidationError = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

const PasswordChangeModal = () => {
  const token = getAccessToken();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<PasswordFormData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<ValidationError>({});
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 비밀번호 validation 규칙
  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return "비밀번호는 최소 8자 이상이어야 합니다.";
    }
    if (!/[A-Za-z]/.test(password)) {
      return "비밀번호는 영문자를 포함해야 합니다.";
    }
    if (!/[0-9]/.test(password)) {
      return "비밀번호는 숫자를 포함해야 합니다.";
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return "비밀번호는 특수문자를 포함해야 합니다.";
    }
    return null;
  };

  // 입력 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // 실시간 validation
    if (name === "newPassword" && value) {
      const error = validatePassword(value);
      setErrors((prev) => ({ ...prev, newPassword: error || undefined }));
    }

    if (name === "confirmPassword" && value) {
      const error =
        value !== formData.newPassword
          ? "비밀번호가 일치하지 않습니다."
          : undefined;
      setErrors((prev) => ({ ...prev, confirmPassword: error }));
    }
  };

  const handleClose = () => {
    router.replace(pathname);
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const newErrors: ValidationError = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = "현재 비밀번호를 입력해주세요.";
    }

    if (!formData.newPassword) {
      newErrors.newPassword = "새 비밀번호를 입력해주세요.";
    } else {
      const passwordError = validatePassword(formData.newPassword);
      if (passwordError) {
        newErrors.newPassword = passwordError;
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호 확인을 입력해주세요.";
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "비밀번호가 일치하지 않습니다.";
    }

    if (formData.currentPassword === formData.newPassword) {
      newErrors.newPassword = "새 비밀번호는 현재 비밀번호와 달라야 합니다.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      // TODO: API 호출 구현
      // await updatePassword(formData);

      // 임시: 성공 시뮬레이션
      const response = await changePassword(token || "", formData);

      if (!response.ok)
        throw new Error("비밀번호 변경에 실패했습니다. 다시 시도해주세요.");

      alert("비밀번호가 성공적으로 변경되었습니다.");
      handleClose();
    } catch (error) {
      console.error("비밀번호 변경 실패:", error);
      alert("비밀번호 변경에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  // 비밀번호 보기/숨기기 토글 아이콘
  const EyeIcon = ({
    show,
    onClick,
  }: {
    show: boolean;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
      {show ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor">
          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
          <path
            fillRule="evenodd"
            d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
            clipRule="evenodd"
          />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor">
          <path
            fillRule="evenodd"
            d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z"
            clipRule="evenodd"
          />
          <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
        </svg>
      )}
    </button>
  );

  return (
    <>
      <BackdropLayout
        isOpen={true}
        onClose={handleClose}
        maxWidth="2xl"
        closeOnBackdropClick={false}>
        <div className="p-8">
          <h2 className="text-heading5 text-gray-900 mb-6">비밀번호 변경</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 현재 비밀번호 */}
            <div>
              <label
                htmlFor="currentPassword"
                className="block text-body4-semi text-gray-700 mb-2">
                현재 비밀번호 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="currentPassword"
                  name="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={formData.currentPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none transition-colors bg-white text-body4-regular text-gray-900 placeholder:text-gray-400 ${
                    errors.currentPassword
                      ? "border-red-300 focus:border-red-500"
                      : "border-gray-200 focus:border-primary-500"
                  }`}
                  placeholder="현재 비밀번호를 입력하세요"
                />
                <EyeIcon
                  show={showCurrentPassword}
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                />
              </div>
              {errors.currentPassword && (
                <p className="mt-1.5 text-body5-regular text-red-600">
                  {errors.currentPassword}
                </p>
              )}
            </div>

            {/* 새 비밀번호 */}
            <div>
              <label
                htmlFor="newPassword"
                className="block text-body4-semi text-gray-700 mb-2">
                새 비밀번호 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={formData.newPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none transition-colors bg-white text-body4-regular text-gray-900 placeholder:text-gray-400 ${
                    errors.newPassword
                      ? "border-red-300 focus:border-red-500"
                      : "border-gray-200 focus:border-primary-500"
                  }`}
                  placeholder="새 비밀번호를 입력하세요"
                />
                <EyeIcon
                  show={showNewPassword}
                  onClick={() => setShowNewPassword(!showNewPassword)}
                />
              </div>
              {errors.newPassword && (
                <p className="mt-1.5 text-body5-regular text-red-600">
                  {errors.newPassword}
                </p>
              )}
              <div className="mt-2 space-y-1">
                <p className="text-caption1-regular text-gray-600">
                  비밀번호 요구사항:
                </p>
                <ul className="text-caption2-regular text-gray-600 space-y-0.5 ml-4">
                  <li
                    className={
                      formData.newPassword.length >= 8
                        ? "text-success"
                        : "text-error"
                    }>
                    • 최소 8자 이상
                  </li>
                  <li
                    className={
                      /[A-Za-z]/.test(formData.newPassword)
                        ? "text-success"
                        : "text-error"
                    }>
                    • 영문자 포함
                  </li>
                  <li
                    className={
                      /[0-9]/.test(formData.newPassword)
                        ? "text-success"
                        : "text-error"
                    }>
                    • 숫자 포함
                  </li>
                  <li
                    className={
                      /[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword)
                        ? "text-success"
                        : "text-error"
                    }>
                    • 특수문자 포함
                  </li>
                </ul>
              </div>
            </div>

            {/* 새 비밀번호 확인 */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-body4-semi text-gray-700 mb-2">
                새 비밀번호 확인 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none transition-colors bg-white text-body4-regular text-gray-900 placeholder:text-gray-400 ${
                    errors.confirmPassword
                      ? "border-red-300 focus:border-red-500"
                      : formData.confirmPassword &&
                          formData.newPassword === formData.confirmPassword
                        ? "border-green-300 focus:border-green-500"
                        : "border-gray-200 focus:border-primary-500"
                  }`}
                  placeholder="새 비밀번호를 다시 입력하세요"
                />
                <EyeIcon
                  show={showConfirmPassword}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 text-body5-regular text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
              {!errors.confirmPassword &&
                formData.confirmPassword &&
                formData.newPassword === formData.confirmPassword && (
                  <p className="mt-1.5 text-body5-regular text-success">
                    ✓ 비밀번호가 일치합니다.
                  </p>
                )}
            </div>

            {/* 버튼 */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 text-body4-semi rounded-lg hover:bg-gray-200 transition-colors"
                disabled={isLoading}>
                취소
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 bg-primary-600 text-white text-body4-semi rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                disabled={isLoading}>
                {isLoading ? "변경 중..." : "비밀번호 변경"}
              </button>
            </div>
          </form>
        </div>
      </BackdropLayout>
    </>
  );
};

export default PasswordChangeModal;
