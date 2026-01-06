import { DataType } from "@/components/inputs";
import { useCallback, useMemo, useState } from "react";

export const useLawyerWidget = (items: number[]) => {
  const [values, setvalues] = useState<number[]>(items ?? []);

  /* 선택된 변호사로 데이터 변경 */
  const handleAssociateLawyerChange = useCallback((selected: DataType[]) => {
    setvalues(selected.map((item) => Number(item.id)).filter(Boolean));
  }, []);

  return useMemo(() => {
    return {
      values,
      handleAssociateLawyerChange,
    };
  }, [values, handleAssociateLawyerChange]);
};
