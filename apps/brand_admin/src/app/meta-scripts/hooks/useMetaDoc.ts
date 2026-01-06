import { useState } from "react";
import { PageDoc, TagSavePayload, ZPage } from "@/app/meta-scripts/type";

export function useMetaDoc(initial: PageDoc) {
  const [doc, setDoc] = useState<PageDoc>(initial);

  const setHead = (v: string[]) => updateDoc("head", v);
  const setBody = (v: string[]) => updateDoc("body", v);

  const toPayload = (): TagSavePayload => {
    const validated = ZPage.parse(doc);
    return { head: validated.head ?? [], body: validated.body ?? [] };
  };

  const updateDoc = (target: string, v: string[]) => {
    setDoc((d) => ({ ...d, [target]: v }));
  };

  return { doc, setDoc, setHead, setBody, toPayload };
}
