import {
  QnABoardSchema,
  QnABoardSchemaType,
} from "@/app/api/service/board/type";
import { useCallback, useState } from "react";

export const useQAHook = (initialData?: QnABoardSchemaType) => {
  const [qa, setQa] = useState<QnABoardSchemaType>(
    initialData ?? {
      questionContent: [],
    }
  );


  const handleChange = (
    key: keyof QnABoardSchemaType,
    value: QnABoardSchemaType[keyof QnABoardSchemaType]
  ) => {
    setQa((prev) => ({ ...prev, [key]: value }));
  };

  return {
    qa,
    setQa,
    handleChange,
    validate: useCallback(() => {
      const result = QnABoardSchema.safeParse(qa);
      if (!result.success) {
        throw new Error(result.error.message);
      }
      return result;
    }, [qa]),
  };
};
