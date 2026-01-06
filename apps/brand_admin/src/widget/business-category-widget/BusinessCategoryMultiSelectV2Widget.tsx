import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import { DataType } from "@/components/inputs";
import { useEffect, useState } from "react";
import {
  uesDepth2SelectedHookType,
  useDepth2SelectedHook,
} from "@/components/inputs/MultiSelect2Depth/hooks";
import MultiSelect2Depth from "@/components/inputs/MultiSelect2Depth/index";

// 기능 및 상태
export const useBusinessCategoryMultiSelectV2WidgetHook = (
  initialValues: number[] | undefined,
  isVisible: boolean = true
) => {
  const [businessCategories, setBusinessCategories] = useState<
    uesDepth2SelectedHookType<Omit<DataType, "id"> & { id: number }>[]
  >([]);
  const [isOpen, setIsOpen] = useState(false);
  const hook = useDepth2SelectedHook(businessCategories);

  // initialValues가 있을 때 초기값 설정
  useEffect(() => {
    if (initialValues && initialValues.length > 0) {
      hook.setValues(initialValues);
    }
  }, [initialValues]);

  useEffect(() => {
    const fetchBusinessCategories = async () => {
      const businessCategories = await CommonCodeFindByGroupCode([
        "BUSINESS_CATEGORY_1",
      ]);

      const businessCategoriesData =
        (businessCategories.data?.BUSINESS_CATEGORY_1?.filter(
          (data) => data.useStatus === "ENABLED"
        ) || []) as (Omit<DataType, "id"> & {
          id: number;
        })[];
      setBusinessCategories(businessCategoriesData);
    };
    if (isVisible) fetchBusinessCategories();
  }, [isVisible]);

  return {
    businessCategories,
    open: isOpen,
    setOpen: setIsOpen,
    values: undefined,
    ...hook,
    setValues: hook.setValues,
  };
};

// 컴포넌트
const BusinessCategoryMultiSelectV2Widget = (
  props: ReturnType<typeof useBusinessCategoryMultiSelectV2WidgetHook>
) => {
  return <MultiSelect2Depth textKey={"name"} {...props} />;
};

export default BusinessCategoryMultiSelectV2Widget;
