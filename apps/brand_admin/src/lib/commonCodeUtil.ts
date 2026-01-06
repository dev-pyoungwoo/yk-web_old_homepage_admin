const FindById = (
  items: { id: number; [key: string]: unknown }[],
  id: number
) => {
  const result = items.find((item) => item.id === id);
  return result ? { ...result } : undefined;
};

const FindByGroupCode = (
  items: {
    id: number;
    groupCode: string;
    parentId: number;
    [key: string]: unknown;
  }[],
  groupCode: string[],
  isRoot?: boolean
) => {
  return items
    .filter(
      (item) =>
        groupCode.includes(item.groupCode) &&
        (isRoot ? item.parentId > 0 : true)
    )
    .map((item) => ({ ...item }));
};

export const CommonCodeUtil = {
  FindById,
  FindByGroupCode,
};
