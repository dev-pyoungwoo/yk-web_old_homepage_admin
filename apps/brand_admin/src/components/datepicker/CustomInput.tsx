import React, { useEffect, useState } from "react";
import calendar from "@/../public/icon/calendar-event.svg";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import { useMessageStore } from "@/store/MessageStore";
import { formatPartial, normalizeAndValidate } from "@/lib";

interface CustomInputProps {
  value?: string;
  onClick?: () => void;
  calendarName?: string;
  disabled?: boolean;
  handleChange: (value: string) => void;
  onClear?: () => void;
  isClearable: boolean;
  isTimePickerEnabled: boolean;
}

const CustomInput = ({
  value,
  onClick,
  calendarName,
  disabled,
  handleChange,
  onClear,
  isTimePickerEnabled = false,
  isClearable,
}: CustomInputProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value || "");
  const actions = useMessageStore((state) => state.actions);

  // value prop이 변경될 때 inputValue 동기화
  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  const isDisabled = disabled ? `pointer-events-none [&]:bg-gray-100` : "";

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "");
    const formatted = formatPartial(digitsOnly, isTimePickerEnabled);
    setInputValue(formatted);
    setIsEditing(true);
  };

  const handleInputBlur = () => {
    setIsEditing(false);
    const normalized = normalizeAndValidate(inputValue);

    const formattedDate = isTimePickerEnabled
      ? "YYYY.MM.DD HH:mm"
      : "YYYY.MM.DD";

    if (!inputValue) return;

    if (normalized) {
      handleChange(normalized);
      setInputValue(normalized);
    } else {
      setInputValue(value || "");
      actions.alert(
        `날짜 형식이 올바르지 않거나 존재하지 않는 날짜입니다.\n"${formattedDate}" 형식으로 입력해주세요.`
      );
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEditing) {
      onClick?.();
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setInputValue("");
    onClear?.();
  };

  return (
    <div
      className={`relative flex items-center border border-gray-300 rounded-md h-[4.8rem] w-[30rem] cursor-pointer bg-white border-solid ${isDisabled}`}
      onClick={handleContainerClick}>
      <Input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        className="flex-grow border-none shadow-none h-[4.8rem]"
        placeholder={isTimePickerEnabled ? "YYYY.MM.DD HH:mm" : "YYYY.MM.DD"}
      />
      <input type="hidden" name={calendarName} value={inputValue} />
      {isClearable && inputValue && (
        <button
          onClick={handleClear}
          className="text-gray-400 hover:text-gray-600 absolute right-[4.5rem]"
          type="button">
          <X className="w-[2.4rem] h-[2.4rem]" />
        </button>
      )}
      <Image
        src={calendar}
        alt="icon"
        width={24}
        height={24}
        className="imgContainer max-w-none max-h-none mx-3"
      />
    </div>
  );
};

export default CustomInput;
