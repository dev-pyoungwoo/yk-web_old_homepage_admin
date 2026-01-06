"use client";

import { MouseEvent, useState } from "react";
import ArrowUpIcon from "@/assets/icon/ArrowUpIcon";
import CheckIcon from "@/assets/icon/CheckIcon";
import CloseIcon from "@/assets/icon/CloseIcon";

type MultiSelectItem = {
  id: number | string;
  text?: string;
  [key: string]: unknown;
};

type MultiSelectProps = {
  items: MultiSelectItem[];
  values: (number | string)[];
  textKey?: string;
  mode?: "top" | "bottom";
  disabled?: boolean;
  onChange?: (values: (number | string)[]) => void;
  placeholder?: string;
};

const ShowItemV2 = ({
  id,
  text,
  disabled,
  onChange,
}: {
  id: number | string;
  text: string;
  disabled: boolean;
  onChange: (event: MouseEvent, id: number | string) => void;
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

const SelectedItemV2 = ({
  id,
  text,
  checked,
  onChange,
  className,
}: {
  id: number | string;
  text: string;
  className?: string;
  checked?: boolean;
  onChange: (event: MouseEvent, id: number | string) => void;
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

const MultiSelectV2 = ({
  mode = "bottom",
  disabled = false,
  items,
  values = [],
  textKey = "text",
  onChange,
  placeholder = "선택해주세요.",
}: MultiSelectProps) => {
  const modeCss = mode === "top" ? "bottom-[5.2rem]" : "top-[5.2rem]";
  const [open, setOpen] = useState(false);
  const [selectedAll, setSelectedAll] = useState(false);
  const Handlers = {
    toggle: (event: MouseEvent, id: number | string) => {
      if (disabled) return;
      event.stopPropagation();

      if (values.includes(id)) {
        onChange?.(values.filter((value) => value !== id));
        setSelectedAll(false);
      } else {
        const addValues = [...values, id];
        onChange?.(addValues);
        setSelectedAll(addValues.length === items.length);
      }
    },
    all: () => {
      const allSelected = !selectedAll;
      setSelectedAll(allSelected);

      if (allSelected) onChange?.(items.map((item) => item.id));
      else onChange?.([]);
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
        {values.length < 1 && placeholder && (
          <span className={"opacity-50"}>{placeholder}</span>
        )}
        {values.length > 0 &&
          items.length > 0 &&
          values.map((value) => {
            const item = items.find((item) => item.id === value);
            if (!item) return null;
            return (
              <ShowItemV2
                key={item.id}
                {...item}
                text={item[textKey] as string}
                disabled={disabled}
                onChange={Handlers.toggle}
              />
            );
          })
        }
      </p>
      {!disabled && (
        <div
          className={`border border-solid border-gray-300 rounded bg-white
          pt-[1rem] px-[2rem]
        transition-all duration-300 overflow-auto absolute ${modeCss} left-0 right-0 z-50      
        ${open ? `opacity-100 h-[15rem]` : "opacity-0 h-0"}`}>
          <SelectedItemV2
            id={0}
            text={"전체 선택"}
            checked={selectedAll}
            onChange={Handlers.all}
            className={`font-bold`}
          />
          {items?.map((item) => (
            <SelectedItemV2
              key={item.id}
              {...item}
              text={item[textKey] as string}
              checked={values.includes(item.id)}
              onChange={Handlers.toggle}
            />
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

export default MultiSelectV2;
