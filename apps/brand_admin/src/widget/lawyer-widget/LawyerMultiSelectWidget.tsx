import { DataType } from "@/components/inputs";
import * as React from "react";
import { useEffect, useState } from "react";
import { getLawyerOptions } from "@/app/api/service/lawyerApi";
import SearchMultiSelect from "@/components/inputs/SearchMultiSelect";
import { useLawyerWidget } from "@/widget/lawyer-widget/hooks/useLawyerWidget";

export const useLawyerMultiSelectWidgetHook = (
  initValues: number[] | undefined,
  isVisible: boolean = true
) => {
  // 변호사 정보(options)
  const [lawyerList, setLawyerList] = useState<DataType[]>([]);
  const hook = useLawyerWidget(initValues ?? []);

  useEffect(() => {
    const fetchData = async () => {
      const lawyer = await getLawyerOptions();

      setLawyerList(lawyer.data ?? []);
    };

    if (isVisible) fetchData();
  }, [isVisible]);

  return {
    lawyerList,
    initValues,
    ...hook,
  };
};

// 컴포넌트
const LawyerMultiSelectWidget = (
  props: ReturnType<typeof useLawyerMultiSelectWidgetHook>
) => {
  return (
    <SearchMultiSelect
      items={props.lawyerList}
      placeholder="변호사 선택"
      value={props.values}
      onChange={props.handleAssociateLawyerChange}
      max_selectable={6}
    />
  );
};

export default LawyerMultiSelectWidget;
