"use client";

import { X, Check } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { DataType } from "@/components/inputs/types";
import ArrowUpIcon from "@/assets/icon/ArrowUpIcon";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useMessageStore } from "@/store/MessageStore";
import { Button } from "@/components/buttons";

const OPTION_HEIGHT_REM = 4; // 한 줄 4rem
const MAX_SELECTABLE = 10; // 최대 선택 가능 개수

type SearchMultiSelectProps = {
  items: DataType[];
  textKey?: string;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  value?: number[];
  max_selectable?: number;
  onChange?: (v: DataType[]) => void;
};

const SearchMultiSelect = ({
  items,
  textKey = "text",
  placeholder = "선택",
  className = "",
  value = [], // 기본값 제공
  onChange,
  max_selectable = MAX_SELECTABLE,
}: SearchMultiSelectProps) => {
  const { actions } = useMessageStore();
  const [open, setOpen] = useState(false);

  // selectedItems를 useMemo로 최적화
  const selectedItems = useMemo(() => {
    if (!value?.length) return [];
    // value 순서 유지
    return value
      .map((id) => items.find((item) => item.id === id))
      .filter((item): item is DataType => item !== undefined);
  }, [items, value]);

  const [selected, setSelected] = useState<DataType[]>(selectedItems);

  // value prop이 변경되면 selected 상태 업데이트
  useEffect(() => {
    setSelected(selectedItems);
  }, [selectedItems]);

  // 선택된 항목들의 ID 배열을 반환하는 함수
  const getSelectedIds = useCallback(
    (items: DataType[]) => items.map((item) => item.id as number),
    []
  );

  // 선택 변경 시 부모 컴포넌트에 알리는 함수
  const notifyChange = useCallback(
    (items: DataType[]) => {
      onChange?.(items);
    },
    [onChange, getSelectedIds]
  );

  // 아이템 선택/해제 함수
  const toggle = useCallback(
    (val: DataType) => {
      // 이미 선택된 항목인지 ID로 확인
      const isSelected = selected.some((item) => item.id === val.id);

      if (isSelected) {
        // 이미 선택된 항목이면 제거
        const next = selected.filter((item) => item.id !== val.id);
        setSelected(next);
        notifyChange(next);
        return;
      }

      // 새로 추가하는 경우 최대 개수 체크
      if (selected.length >= max_selectable) {
        setOpen(false);
        actions.alert(`최대 ${max_selectable}명까지 등록 가능합니다.`);
        return;
      }

      // 최대 개수 이하면 추가
      const next = [...selected, val];
      setSelected(next);
      notifyChange(next);
    },
    [selected, max_selectable, actions, notifyChange]
  );

  // 특정 인덱스의 항목 제거
  const removeItem = useCallback(
    (index: number) => {
      const next = [...selected];
      next.splice(index, 1);
      setSelected(next);
      notifyChange(next);
    },
    [selected, notifyChange]
  );

  // 라벨 텍스트 계산
  const label = useMemo(
    () =>
      selected.length === 0 ? placeholder : `선택 항목 ( ${selected.length} )`,
    [selected.length, placeholder]
  );

  return (
    <div className="text-label2-regular">
      {/* 선택된 항목 표시 부분 */}
      <div className="flex flex-wrap gap-2 mb-[1rem]">
        {selected.map((item, index) => (
          <span
            key={`${item.id}-${index}`}
            className="bg-gray-200 px-2 py-1 rounded flex items-center gap-1">
            {/* 아이템 텍스트 표시 */}
            <Button
              title={`${item[textKey]} (${item["detail"]})`}
              className="text-xs text-primary-600 hover:opacity-80 !p-[0.5rem]"
              handleClick={() => removeItem(index)}>
              <X className="w-[1.5rem] h-[1.5rem] text-danger_dark" />
            </Button>
          </span>
        ))}
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        {/* ── Trigger ── */}
        <PopoverTrigger asChild>
          <div
            className={`relative flex items-center w-full bg-white rounded border border-solid border-gray-300 cursor-pointer ${className} !px-[1.6rem] !py-[1.7rem]`}>
            <span className="truncate font-medium text-gray-800">{label}</span>
            <ArrowUpIcon
              className={`absolute right-[1.5rem] w-[1.2rem] text-primary transition-transform duration-200 pointer-events-none ${
                open ? "rotate-180" : ""
              }`}
            />
          </div>
        </PopoverTrigger>

        {/* ── Dropdown ── */}
        <PopoverContent
          sideOffset={0}
          className="p-0 w-[var(--radix-popover-trigger-width)] bg-white shadow-lg">
          <Command className="overflow-hidden flex flex-col rounded border border-solid border-gray-300">
            {/* 검색창 padding 강화 */}
            <CommandInput
              placeholder="검색..."
              className="sticky top-0 z-10 px-4 py-3 border-b !py-[1.7rem] !text-label2-regular"
            />
            <CommandList className="overflow-y-auto">
              {items.map((opt) => {
                const isSelected = selected.some((item) => item.id === opt.id);
                return (
                  <CommandItem
                    key={opt.id}
                    onSelect={() => toggle(opt)}
                    className={`flex justify-between cursor-pointer px-4 !text-label2-regular ${
                      isSelected
                        ? "bg-gray-200 text-sky-900"
                        : "hover:bg-gray-100"
                    }`}
                    style={{ minHeight: `${OPTION_HEIGHT_REM}rem` }}>
                    <div className="flex gap-[1rem]">
                      <span>{opt[textKey] as string}</span>
                      {typeof opt.detail === "string" &&
                        opt.detail.trim() !== "" && (
                          <span className="text-gray-500 text-xs !text-label3-regular">
                            {opt.detail}
                          </span>
                        )}
                    </div>
                    {isSelected && <Check className="!h-[2rem] !w-[2rem]" />}
                  </CommandItem>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default SearchMultiSelect;
