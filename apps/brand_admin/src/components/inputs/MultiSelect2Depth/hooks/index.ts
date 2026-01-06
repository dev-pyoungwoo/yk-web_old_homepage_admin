import { useCallback, useEffect, useMemo, useState } from "react";

export type uesDepth2SelectedHookType<T extends { id: number }> = {
  id: number;
  children?: T[];
  [key: string]: unknown;
};

const getInitialValues = <T extends { id: number }>(
  items: uesDepth2SelectedHookType<T>[],
  values: number[] = []
) => {
  const newMap = new Map<number, T[]>();

  // children id 순서대로 찾으므로, 부모 순서, 자식 순서 자동 유지됨
  values.forEach((childId) => {
    const parent = items.find((parent) =>
      parent.children?.some((child) => child.id === childId)
    );
    if (!parent) return;

    const foundChild = parent.children!.find((child) => child.id === childId);
    if (!foundChild) return;

    const currentChildren = newMap.get(parent.id) || [];

    newMap.set(parent.id, [...currentChildren, foundChild]);
  });

  return newMap;
};

export const useDepth2SelectedHook = <T extends { id: number }>(
  items: uesDepth2SelectedHookType<T>[]
) => {
  const [selectedParent, setSelectedParent] = useState<
    uesDepth2SelectedHookType<T>
  >({
    id: 0,
  });
  const [values, setValues] = useState<number[]>([]);
  const [selectedValues, setSelectedValues] = useState(
    () => new Map<number, T[]>()
  );

  useEffect(() => {
    setSelectedValues(getInitialValues(items, values));
  }, [items, values]);

  const handleParentClick = useCallback(
    (id: number) => {
      setSelectedParent(() => {
        const find = items.find((item) => item.id === id) || { id: 0 };
        return { ...find };
      });
    },
    [items]
  );

  const handleChildClick = useCallback(
    (id: number) => {
      setSelectedValues((prev) => {
        const newMap = new Map(prev); // Map을 복제해야 React state가 변경 감지 가능

        const currentChildren = newMap.get(selectedParent.id) || [];

        const isExist = currentChildren.some((item) => item.id === id);
        let newChildren: T[];

        if (isExist) {
          // 기존 children 유지하되 해당 id만 빼고 순서 유지
          newChildren = currentChildren.filter((item) => item.id !== id);
          if (newChildren.length === 0) {
            newMap.delete(selectedParent.id);
          } else {
            newMap.set(selectedParent.id, newChildren);
          }
        } else {
          const foundChild = selectedParent.children?.find(
            (item) => item.id === id
          );
          if (!foundChild) return newMap;

          const newItem: T = { ...foundChild };
          // 순서 보존을 위해 기존 + push
          newChildren = [...currentChildren, newItem] as T[];
          newMap.set(selectedParent.id, newChildren);
        }

        return newMap;
      });
    },
    [selectedParent]
  );

  const handleRemoveSelectedValue = useCallback(
    (id: number, parentId: number) => {
      setSelectedValues((prev) => {
        const children = prev.get(parentId);
        const deletedData = children?.filter((item) => item.id !== id) || [];
        prev.set(parentId, deletedData);
        return new Map(prev);
      });
    },
    []
  );

  return useMemo(() => {
    return {
      // properties
      items,
      selectedParent,
      selectedValues,

      // event handlers
      handleParentClick,
      handleChildClick,
      handleRemoveSelectedValue,
      // getters
      getValues: () => {
        return Array.from(selectedValues.entries())
          .map(([parentId, children]) => ({
            parentId,
            children,
          }))
          .flatMap((item) => item.children)
          .map((item) => item.id);
      },

      // setters
      setValues,
    };
  }, [items, selectedParent, selectedValues]);
};
