export const isNotModify = <PREV extends object, SAVE extends object>(
  prev: PREV,
  save: SAVE
) => {
  if (Object.keys(prev).length < 1) return false;

  return !Object.entries(prev).find(([key, value]) => {
    if (!save.hasOwnProperty(key)) return false;
    return save[key as keyof SAVE] != value;
  });
};
