import { useCallback, useRef, useState } from "react";
import {
  MediaNewsBoardSchema,
  MediaNewsBoardSchemaType,
} from "@/app/api/service/board/type";

export const useMediaNews = (initData?: MediaNewsBoardSchemaType) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [news, setNews] = useState<MediaNewsBoardSchemaType>({
    reporterInfo: initData?.reporterInfo || "",
    originalUrl: initData?.originalUrl || "",
    headlineSummary: initData?.headlineSummary || "",
    publishedDate: initData?.publishedDate || "",
  });

  const handleChange = useCallback(
    (
      key: keyof MediaNewsBoardSchemaType,
      value: MediaNewsBoardSchemaType[keyof MediaNewsBoardSchemaType]
    ) => {
      setNews((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  return {
    news,
    fileInputRef,
    handleChange,
    setNews,
    validate: useCallback(() => {
      const result = MediaNewsBoardSchema.safeParse(news);
      if (!result.success) {
        throw new Error(result.error.message);
      }
      return result;
    }, [news]),
  };
};
