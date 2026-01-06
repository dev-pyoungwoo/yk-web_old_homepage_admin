"use client";

import { PrimaryButton } from "@/components/buttons";
import { Dispatch, SetStateAction } from "react";
import { useDepth2SelectedHook } from "./hooks";

export interface MultiSelect2DepthItemsProps {
  id: number;
  text?: string;
  [key: string]: unknown;
  children?: MultiSelect2DepthItemsProps[];
  orderNumber?: number;
}

interface MultiSelect2DepthProps
  extends ReturnType<typeof useDepth2SelectedHook> {
  textKey?: string;
  open?: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  items: MultiSelect2DepthItemsProps[];
}

const ViewValuesComponent = ({
  items,
  values,
  textKey,
  handleClose,
}: {
  items: MultiSelect2DepthItemsProps[];
  values?: Map<number, MultiSelect2DepthItemsProps[] | undefined>;
  textKey: keyof MultiSelect2DepthItemsProps;
  handleClose: (id: number, parentId: number) => void;
}) => {
  return (
    <div
      className={`flex flex-wrap gap-[0.5rem] p-[1rem] 
      border-b border-solid border-gray-300 text-body5-regular
      min-h-[5.2rem] max-h-[11.5rem] overflow-auto
      `}>
      {values
        ?.entries()
        .flatMap(
          ([parentId, children]) =>
            children?.map((child) => {
              const findParent = items.find((i) => i.id === parentId);
              return (
                <p
                  key={child.id}
                  className={`flex px-[1.5rem] py-[.5rem] gap-[0.5rem] bg-primary-400 text-white p-[0.25rem] rounded-[5rem]`}>
                  <span>{findParent?.[textKey] as string}</span>
                  <span>{">"}</span>
                  <span>{child[textKey] as string}</span>
                  <span
                    className={`cursor-pointer hover:text-primary hover:font-bold`}
                    onClick={() =>
                      handleClose(child.id, child.parentId as number)
                    }>
                    {"X"}
                  </span>
                </p>
              );
            }) || []
        )
        .toArray()}
    </div>
  );
};

const ParentComponent = ({
  item,
  textKey,
  selectedId,
  onSelected,
}: {
  item: MultiSelect2DepthItemsProps;
  textKey: keyof MultiSelect2DepthItemsProps;
  selectedId: number;
  onSelected: (id: number) => void;
}) => {
  return (
    <p
      className={`
      text-body4-regular
      cursor-pointer
      ${selectedId && item.id === selectedId && "text-primary-500 font-bold"}
      `}
      onClick={() => onSelected(item.id)}>
      {item[textKey as keyof MultiSelect2DepthItemsProps] as string}
    </p>
  );
};

const ChildComponent = ({
  item,
  textKey,
  isSelected,
  onSelected,
}: {
  item: MultiSelect2DepthItemsProps;
  textKey: keyof MultiSelect2DepthItemsProps;
  isSelected: boolean;
  onSelected: (id: number) => void;
}) => {
  return (
    <p
      className={`
      h-[2rem]
      text-body4-regular
      cursor-pointer
      ${isSelected && "text-error"}
      `}
      onClick={() => onSelected(item.id)}>
      {item[textKey as keyof MultiSelect2DepthItemsProps] as string}
    </p>
  );
};

const MultiSelect2Depth = ({
  textKey = "text",
  open = false,
  setOpen,
  items,
  selectedParent,
  selectedValues,
  handleParentClick,
  handleChildClick,
  handleRemoveSelectedValue,
}: MultiSelect2DepthProps) => {
  return (
    open && (
      <div className={`absolute z-10 left-[20rem]`}>
        <div
          className={`border border-solid border-gray-300 rounded bg-white w-[50rem]`}>
          <ViewValuesComponent
            items={items}
            values={selectedValues}
            textKey={textKey}
            handleClose={handleRemoveSelectedValue}
          />
          <div className={`flex max-h-[40rem]`}>
            <div
              className={`flex flex-col w-[20rem] 
        p-[1rem] gap-[0.5rem]
         overflow-auto
        `}>
              {items.map((item) => (
                <ParentComponent
                  key={item.id}
                  selectedId={
                    selectedParent?.id === item.id ||
                    selectedValues?.get(item.id)
                      ? item.id
                      : 0
                  }
                  item={item}
                  textKey={textKey}
                  onSelected={handleParentClick}
                />
              ))}
            </div>
            <div
              className={`flex w-full flex-wrap gap-y-[3rem] gap-x-[1rem]
          border-t-0 border-r-0 border-b-0
        border-l border-solid border-gray-300
        transition-all duration-500
        overflow-auto h-full
        ${selectedParent ? "w-full border p-[1rem]" : "w-0"}
        `}>
              {selectedParent &&
                selectedParent.children?.map((item) => (
                  <ChildComponent
                    key={item.id}
                    item={item}
                    textKey={textKey}
                    isSelected={
                      !!selectedValues
                        .get(selectedParent.id)
                        ?.find((child) => child.id === item.id)
                    }
                    onSelected={(id) => handleChildClick(id)}
                  />
                ))}
            </div>
          </div>
        </div>
        <div
          className={`flex justify-end gap-[1rem] border-l border-b border-r border-solid border-gray-300 p-[1rem] bg-white w-[50rem]`}>
          <PrimaryButton
            title={"확인"}
            onClick={() => {
              setOpen(false);
            }}
          />
        </div>
      </div>
    )
  );
};

export default MultiSelect2Depth;
