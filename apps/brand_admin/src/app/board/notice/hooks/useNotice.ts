import {
  BoardContentSchema,
  BoardContentSchemaType,
} from "@/app/api/service/board/type";
import { useCallback, useState } from "react";

export const useNotice = (initialData?: BoardContentSchemaType) => {
  const [notice, setNotice] = useState(
    initialData ?? {
      content: "",
    }
  );

  const handleChange = (
    key: keyof BoardContentSchemaType,
    value: BoardContentSchemaType[keyof BoardContentSchemaType]
  ) => {
    setNotice((prev) => ({ ...prev, [key]: value }));
  };

  return {
    notice,
    setNotice,
    handleChange,
    validate: useCallback(() => {
      const result = BoardContentSchema.safeParse(notice);
      if (!result.success) {
        throw new Error(result.error.message);
      }
      return result;
    }, [notice]),
  };
};
