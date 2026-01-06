import { useMemo } from "react";
import { getMeta, getMetaContent } from "@/app/meta-scripts/utils";
import { PageDoc } from "@/app/meta-scripts/type";

export function useOgImage(doc: PageDoc) {
  return useMemo(
    () => getMetaContent(getMeta(doc.head, "property", "og:image")),
    [doc.head]
  );
}
