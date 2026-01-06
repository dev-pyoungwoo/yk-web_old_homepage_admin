import { LabelFieldBox } from "@/components/box";
import { Input } from "@/components/inputs";
import * as React from "react";
import { ChangeEvent, useCallback, useMemo } from "react";
import MultiInputBox from "@/components/inputs/MultiInputBox";

export type MetaTagValues = {
  metaTitle?: string;
  metaKeywords?: string;
  metaDescription?: string;
};

type MetaTagsInputsProps = {
  values: MetaTagValues;
  disabled?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handlePropValueChange?: (key: string, value: string) => void;
  className?: string;
};

const MetaTagsInputs = ({
  values,
  disabled = false,
  onChange,
  className = "",
  handlePropValueChange,
}: MetaTagsInputsProps) => {
  /** 키워드 배열 핸들링 */
  const handleKeywordsChange = useCallback(
    (newKeywords: string[]) => {
      if (handlePropValueChange) {
        handlePropValueChange("metaKeywords", newKeywords.join(", "));
      }
    },
    [handlePropValueChange]
  );

  /** 키워드 분할된 배열 메모 */
  const keywordItems = useMemo(() => {
    return values.metaKeywords ? values.metaKeywords.split(",") : [];
  }, [values.metaKeywords]);

  return (
    <section className={`${className}`}>
      <LabelFieldBox title={"meta tag[title]"}>
        <Input
          disabled={disabled}
          value={values.metaTitle}
          name={"metaTitle"}
          onChange={onChange}
        />
      </LabelFieldBox>
      <LabelFieldBox title={"meta tag[keywords]"}>
        <MultiInputBox
          items={keywordItems}
          onItemsChange={handleKeywordsChange}
        />
      </LabelFieldBox>
      <LabelFieldBox title={"meta tag[description]"}>
        <Input
          disabled={disabled}
          value={values.metaDescription}
          name={"metaDescription"}
          onChange={onChange}
        />
      </LabelFieldBox>
    </section>
  );
};

export default MetaTagsInputs;
