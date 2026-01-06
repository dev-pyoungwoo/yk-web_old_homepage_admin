import { DraggableBox } from "@/components/box";
import { InfoButton, PrimaryButton } from "@/components/buttons";
import {
  Dispatch,
  Ref,
  SetStateAction,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";

export interface MultiSelect2DepthItemsProps {
  id: number;
  text?: string;
  [key: string]: unknown;
  children?: MultiSelect2DepthItemsProps[];
  checked?: boolean;
}

/**
 * @example getValues => [21,22,23,...]
 * @example mapParentsWithChildren => [{parentId: 1, children: [11,12,13]},{parentId: 2, children: [21,22,23]},....]
 * @example getParentChildrenMap => {1: [1,2,3], 2:[21,22,23]}
 * @example getSeparatedParentChildData => {parents: [1,2,3],children: [21,22,23]}
 */
export interface MultiSelect2DepthRefType {
  getValues: () => number[];
  mapParentsWithChildren: () => { parentId: number; children: number[] }[];
  getParentChildrenMap: () => Record<number, number[]>;
  getSeparatedParentChildData: () => { parents: number[]; children: number[] };
}

interface MultiSelect2DepthProps {
  values: number[];
  textKey?: string;
  open?: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  items: MultiSelect2DepthItemsProps[];
  ref: Ref<MultiSelect2DepthRefType>;
  onSuccess: (values: number[]) => void;
}

const transformToMap = (
  data: MultiSelect2DepthItemsProps[],
  textKey: keyof MultiSelect2DepthItemsProps,
  values: number[]
) => {
  const result: Record<number, MultiSelect2DepthItemsProps[]> = {};

  data.forEach((parent) => {
    if (!parent.children) return;

    result[parent.id] = parent.children.map((child) => ({
      ...child,
      parentId: parent.id,
      parentText: parent[textKey],
      checked: values.includes(child.id),
    })); // parent.id를 키로 children을 맵핑
  });

  return result;
};

const getValues = (values: Record<number, MultiSelect2DepthItemsProps[]>) => {
  return Object.entries(values)
    .filter(([, children]) => children.some((child) => child.checked))
    .flatMap(([, children]) =>
      children.filter((child) => child.checked).map((child) => child.id)
    );
};

const getParentChildrenMap = (
  values: Record<number, MultiSelect2DepthItemsProps[]>
) => {
  const result: { [key: number]: number[] } = {};

  for (const parentId in values) {
    const children = values[parentId];
    const checkedChildren = children
      .filter((child) => child.checked)
      .map((child) => child.id);

    if (checkedChildren.length > 0) {
      result[parentId] = checkedChildren;
    }
  }

  return result;
};

const mapParentsWithChildren = (
  values: Record<number, MultiSelect2DepthItemsProps[]>
) => {
  return Object.entries(values)
    .filter(([, children]) => children.some((child) => child.checked))
    .map(([parentId, children]) => ({
      parentId: Number(parentId),
      children: children
        .filter((child) => child.checked)
        .map((child) => child.id),
    }));
};

const getSeparatedParentChildData = (
  values: Record<number, MultiSelect2DepthItemsProps[]>
) => {
  const parentIds: number[] = [];

  const resultChildren = Object.entries(values)
    .filter(([, children]) => children.some((child) => child.checked))
    .flatMap(([parentId, children]) => {
      const resultChildren = children
        .filter((child) => child.checked)
        .map((child) => child.id);

      if (resultChildren.length > 0) {
        parentIds.push(Number(parentId));
        return resultChildren;
      }

      return [];
    });

  return { parents: parentIds, children: resultChildren };
};

const ViewValuesComponent = ({
  values,
  textKey,
  handleClose,
}: {
  values: Record<number, MultiSelect2DepthItemsProps[]>;
  textKey: keyof MultiSelect2DepthItemsProps;
  handleClose: (id: number, parentId: number) => void;
}) => {
  return (
    <div
      className={`flex flex-wrap gap-[0.5rem] p-[1rem] 
      border-b border-solid border-gray-300 text-body5-regular
      min-h-[5.2rem] max-h-[11.5rem] overflow-auto
      `}>
      {Object.entries(values)
        .filter(([, children]) => children.some((child) => child.checked))
        .flatMap(([, children]) =>
          children
            .filter((child) => child.checked)
            .map((child) => (
              <p
                key={child.id}
                className={`flex px-[1.5rem] py-[.5rem] gap-[0.5rem] bg-primary-400 text-white p-[0.25rem] rounded-[5rem]`}>
                <span>{child.parentText as string}</span>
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
            ))
        )}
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
      ${item.checked && "text-error"} ${selectedId && item.id === selectedId && "text-primary-500 font-bold"}
      `}
      onClick={() => onSelected(item.id)}>
      {item[textKey as keyof MultiSelect2DepthItemsProps] as string}
    </p>
  );
};

const ChildComponent = ({
  item,
  textKey,
  onSelected,
}: {
  item: MultiSelect2DepthItemsProps;
  textKey: keyof MultiSelect2DepthItemsProps;
  onSelected: (id: number) => void;
}) => {
  return (
    <p
      className={`
      h-[2rem]
      text-body4-regular
      cursor-pointer
      ${item.checked && "text-error"}
      `}
      onClick={() => onSelected(item.id)}>
      {item[textKey as keyof MultiSelect2DepthItemsProps] as string}
    </p>
  );
};

const MultiSelect2Depth = ({
  values,
  textKey = "text",
  items,
  ref,
  open = false,
  setOpen,
  onSuccess,
}: MultiSelect2DepthProps) => {
  const [selectedParentId, setSelectedParentId] = useState<number>(0);
  const [child, setChild] = useState(() =>
    transformToMap(items, textKey, values)
  );
  const [parent, setParent] = useState(() =>
    items.map((item) => ({
      ...item,
      checked: item.children?.some((child) => values.includes(child.id)),
    }))
  );

  useEffect(() => {
    setChild(transformToMap(items, textKey, values));
    setParent(
      items.map((item) => ({
        ...item,
        checked: item.children?.some((child) => values.includes(child.id)),
      }))
    );
  }, [items, values]);

  const handleParentClick = useCallback(
    (id: number) => setSelectedParentId(id),
    []
  );

  const handleChildClick = useCallback(
    (id: number, parentId: number) =>
      setChild((prev) => {
        const result = {
          ...prev,
          [parentId]: prev[parentId].map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          ),
        };

        const checked = result[parentId].some((item) => item.checked);
        setParent((prev) =>
          prev.map((item) =>
            item.id === parentId ? { ...item, checked } : item
          )
        );

        return result;
      }),
    []
  );

  useImperativeHandle(
    ref,
    () => ({
      getValues: () => getValues(child),
      getParentChildrenMap: () => getParentChildrenMap(child),
      mapParentsWithChildren: () => mapParentsWithChildren(child),
      getSeparatedParentChildData: () => getSeparatedParentChildData(child),
    }),
    [child]
  );

  return (
    open && (
      <DraggableBox>
        <div
          className={`border border-solid border-gray-300 rounded bg-white w-[50rem]`}>
          <ViewValuesComponent
            values={child}
            textKey={textKey}
            handleClose={handleChildClick}
          />
          <div className={`flex max-h-[50rem]`}>
            <div
              className={`flex flex-col w-[20rem] 
        p-[1rem] gap-[0.5rem]
         overflow-auto
        `}>
              {parent.map((item) => (
                <ParentComponent
                  key={item.id}
                  selectedId={selectedParentId}
                  item={item}
                  textKey={textKey}
                  onSelected={handleParentClick}
                />
              ))}
            </div>
            <div
              className={`flex w-full flex-wrap gap-[1rem]
          border-t-0 border-r-0 border-b-0
        border-l border-solid border-gray-300
        transition-all duration-500
        overflow-auto
        ${selectedParentId !== 0 ? "w-full border p-[1rem]" : "w-0"}
        `}>
              {child[selectedParentId] &&
                child[selectedParentId].map((item) => (
                  <ChildComponent
                    key={item.id}
                    item={item}
                    textKey={textKey}
                    onSelected={(id) => handleChildClick(id, selectedParentId)}
                  />
                ))}
            </div>
          </div>
        </div>
        <div
          className={`flex justify-end gap-[1rem] border-l border-b border-r border-solid border-gray-300 p-[1rem] bg-white`}>
          <InfoButton
            title={"닫기"}
            onClick={() => {
              setOpen(false);
            }}
          />
          <PrimaryButton
            title={"확인"}
            onClick={() => {
              setOpen(false);
              onSuccess(getValues(child));
            }}
          />
        </div>
      </DraggableBox>
    )
  );
};

export default MultiSelect2Depth;
