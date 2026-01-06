import {
  BusinessCaseBoardSchema,
  BusinessCaseBoardSchemaType,
} from "@/app/api/service/board/type";
import { useCallback, useRef, useState } from "react";

export const useBusinessCase = (initialData?: BusinessCaseBoardSchemaType) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [businessCase, setBusinessCase] = useState<BusinessCaseBoardSchemaType>(
    initialData ?? {
      lawyerSearchReasonSectionSubContent: [],
      caseIssueSectionSubContent: [],
      supportContentContent: "",
      caseResultInfo: [],
      caseResultMeaningSectionContent: "",
      caseResultSectionImageUrl: "",
      caseResultSectionImage: undefined,
    }
  );

  const handleChange = useCallback(
    (
      key: keyof BusinessCaseBoardSchemaType,
      value: BusinessCaseBoardSchemaType[keyof BusinessCaseBoardSchemaType]
    ) => {
      setBusinessCase((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  return {
    businessCase,
    handleChange,
    fileInputRef,
    setBusinessCase,
    validate: useCallback(() => {
      const result = BusinessCaseBoardSchema.safeParse(businessCase);
      if (!result.success) {
        throw new Error(result.error.message);
      }
      return result;
    }, [businessCase]),
  };
};
