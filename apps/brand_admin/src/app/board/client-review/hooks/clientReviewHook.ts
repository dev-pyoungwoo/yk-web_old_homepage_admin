import {
  ClientReviewBoardSchema,
  ClientReviewBoardSchemaType,
} from "@/app/api/service/board/type";
import { useCallback, useRef, useState } from "react";

type ClientReviewKey =
  | "lawyerSearchReasonSectionSubContent"
  | "caseResultSectionContent"
  | "supportContentSubContent";

export const useClientReviewHook = (
  initialData: ClientReviewBoardSchemaType = {
    clientReviewType: undefined,
    lawyerSearchReasonSectionSubContent: [],
    caseResultSectionContent: [],
    supportContentSubContent: [],
  }
) => {
  const [clientReview, setClientReview] =
    useState<ClientReviewBoardSchemaType>(initialData);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = useCallback(
    (
      key: keyof ClientReviewBoardSchemaType,
      value: ClientReviewBoardSchemaType[keyof ClientReviewBoardSchemaType]
    ) => {
      setClientReview((prev) => ({ ...prev, [key]: value }));
    },
    [clientReview]
  );

  const addItem = useCallback(
    (key: ClientReviewKey, value?: string) => {
      setClientReview((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), value || ""],
      }));
    },
    [clientReview]
  );

  const deleteItem = useCallback(
    (key: ClientReviewKey, index: number) => {
      if (
        key === "lawyerSearchReasonSectionSubContent" ||
        key === "caseResultSectionContent" ||
        key === "supportContentSubContent"
      ) {
        setClientReview((prev) => ({
          ...prev,
          [key]: prev[key]?.filter((_, i) => i !== index),
        }));
      }
    },
    [clientReview]
  );

  return {
    clientReview,
    fileInputRef,
    setClientReview,
    handleChange,
    addItem,
    deleteItem,
    validate: useCallback(() => {
      const result = ClientReviewBoardSchema.safeParse(clientReview);

      if (!result.success) {
        throw new Error(result.error.message);
      }

      return result.data;
    }, [clientReview]),
  };
};
