"use client";

import React, { useState, useMemo } from "react";
import { Check, ChevronDown } from "lucide-react";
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
  CommandEmpty,
} from "@/components/ui/command";

type SearchableSelectProps<T> = {
  items: T[];
  value: number | null;
  onChange: (value: number, item: T) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  getLabel: (item: T) => string;
  getValue: (item: T) => number;
  getDetail?: (item: T) => string;
};

export function SearchableSelect<T>({
  items,
  value,
  onChange,
  placeholder = "선택하세요",
  className = "",
  disabled = false,
  getLabel,
  getValue,
  getDetail,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false);

  // 선택된 항목 찾기
  const selectedItem = useMemo(() => {
    return items.find((item) => getValue(item) === value);
  }, [items, value, getValue]);

  // 라벨 텍스트
  const label = selectedItem ? getLabel(selectedItem) : placeholder;

  const handleSelect = (item: T) => {
    const itemValue = getValue(item);
    onChange(itemValue, item);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* Trigger */}
      <PopoverTrigger asChild>
        <div
          className={`relative flex items-center w-full bg-white rounded-lg border border-gray-300 cursor-pointer hover:border-gray-400 transition-colors ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          } ${className}`}>
          <span
            className={`flex-1 px-4 py-2.5 text-sm truncate ${
              selectedItem ? "text-gray-900" : "text-gray-500"
            }`}>
            {label}
          </span>
          <ChevronDown
            className={`absolute right-3 w-4 h-4 text-gray-500 transition-transform duration-200 pointer-events-none ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </PopoverTrigger>

      {/* Dropdown */}
      <PopoverContent
        sideOffset={4}
        className="p-0 w-[var(--radix-popover-trigger-width)] bg-white shadow-lg border border-gray-300">
        <Command className="overflow-hidden flex flex-col rounded">
          {/* 검색창 */}
          <CommandInput
            placeholder="검색..."
            className="sticky top-0 z-10 px-4 py-3 border-b text-sm"
          />

          {/* 결과 리스트 */}
          <CommandList className="overflow-y-auto max-h-[300px]">
            <CommandEmpty className="py-6 text-center text-sm text-gray-500">
              검색 결과가 없습니다.
            </CommandEmpty>

            {items.map((item) => {
              const itemValue = getValue(item);
              const isSelected = itemValue === value;
              const itemLabel = getLabel(item);
              const itemDetail = getDetail?.(item);

              return (
                <CommandItem
                  key={itemValue}
                  onSelect={() => handleSelect(item)}
                  className={`flex justify-between items-center cursor-pointer px-4 py-3 text-sm ${
                    isSelected
                      ? "bg-blue-50 text-blue-900"
                      : "hover:bg-gray-100"
                  }`}>
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <span className="truncate font-medium">{itemLabel}</span>
                    {itemDetail && (
                      <span className="text-xs text-gray-500 truncate">
                        {itemDetail}
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-blue-600 flex-shrink-0 ml-2" />
                  )}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
