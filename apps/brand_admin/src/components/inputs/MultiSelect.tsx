"use client";

import { MouseEvent, useState } from "react";
import ArrowUpIcon from "@/assets/icon/ArrowUpIcon";
import CheckIcon from "@/assets/icon/CheckIcon";
import CloseIcon from "@/assets/icon/CloseIcon";

type MultiSelectItem = {
  id: number;
  text: string;
  checked?: boolean;
};

type MultiSelectProps = {
  items: MultiSelectItem[];
  mode?: "top" | "bottom";
  disabled?: boolean;
  onChange: (syncData: MultiSelectItem[]) => void;
  placeholder?: string;
};

const ShowItem = ({
  id,
  text,
  disabled,
  onChange,
}: {
  id: number;
  text: string;
  disabled: boolean;
  onChange: (event: MouseEvent, id: number) => void;
}) => {
  return (
    <span
      className={`flex items-center bg-gray-200 rounded-3xl py-[.4rem] px-[1rem] text-nowrap`}>
      {text}
      {!disabled && (
        <span
          className={`ml-2          
          text-gray-300 cursor-pointer 
          hover:text-primary hover:font-bold`}
          onClick={(event) => onChange(event, id)}>
          <CloseIcon className={`w-[1.2rem] h-[1.2rem]`} color={"#ACB6C7"} />
        </span>
      )}
    </span>
  );
};

const SelectedItem = ({
  id,
  text,
  checked,
  onChange,
  className,
}: {
  id: number;
  text: string;
  className?: string;
  checked?: boolean;
  onChange: (event: MouseEvent, id: number) => void;
}) => {
  return (
    <p
      className={`flex items-center h-[3.5rem]
      cursor-pointer text-gray-800 hover:text-primary-400 hover:font-bold 
      ${checked ? "text-primary-500" : ""} 
      ${className}`}
      key={id}
      onClick={(event) => onChange(event, id)}>
      {text}
      {checked && (
        <span className={`ml-[.2rem] mb-[.5rem]`}>
          <CheckIcon color={"#2934CF"} className={`w-[2rem] h-[2rem]`} />
        </span>
      )}
    </p>
  );
};

const MultiSelect = ({
  mode = "bottom",
  disabled = false,
  items,
  onChange,
  placeholder = "선택해주세요.",
}: MultiSelectProps) => {
  const modeCss = mode === "top" ? "bottom-[5.2rem]" : "top-[5.2rem]";
  const [open, setOpen] = useState(false);
  const [selectedAll, setSelectedAll] = useState(false);
  const Handlers = {
    toggle: (event: MouseEvent, id: number) => {
      if (disabled) return;
      event.stopPropagation();
      const updateSelectedItems = items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      onChange(updateSelectedItems);
      setSelectedAll(
        updateSelectedItems.filter((item) => item.checked).length ===
          updateSelectedItems.length
      );
    },
    all: () => {
      const updateSelectedItems = items.map((item) => ({
        ...item,
        checked: !selectedAll,
      }));
      onChange(updateSelectedItems);
      setSelectedAll(!selectedAll);
    },
  };

  return (
    <section
      className={`relative text-label3-regular border border-solid rounded border-gray-300 pr-[4rem] ${disabled ? "bg-disabled" : "bg-white cursor-pointer"}`}
      tabIndex={0}
      onClick={() => setOpen(!open)}
      onBlur={() => setOpen(false)}>
      <p
        className="flex items-center gap-[.5rem]
        text-label3-regular
        px-[.8rem] py-[1.3rem] min-h-[5.2rem] overflow-x-auto scroll-width-[1px]
        custom-scrollbar
        ">
        {!items.some((item) => item.checked) && placeholder && (
          <span className={"opacity-50"}>{placeholder}</span>
        )}
        {items
          ?.filter((item) => item.checked)
          .map((item) => (
            <ShowItem
              key={item.id}
              {...item}
              disabled={disabled}
              onChange={Handlers.toggle}
            />
          ))}
      </p>
      {!disabled && (
        <div
          className={`border border-solid border-gray-300 rounded bg-white
          pt-[1rem] px-[2rem]
        transition-all duration-300 overflow-auto absolute ${modeCss} left-0 right-0 z-10      
        ${open ? `opacity-100 h-[15rem]` : "opacity-0 h-0"}`}>
          <SelectedItem
            id={0}
            text={"전체 선택"}
            checked={selectedAll}
            onChange={Handlers.all}
            className={`font-bold`}
          />
          {items?.map((item) => (
            <SelectedItem key={item.id} {...item} onChange={Handlers.toggle} />
          ))}
        </div>
      )}

      <ArrowUpIcon
        color={open ? "#000" : undefined}
        className={`absolute right-[1.2rem] top-1/2 translate-y-[-50%] pointer-events-none transition-all`}
      />
    </section>
  );
};

export default MultiSelect;
