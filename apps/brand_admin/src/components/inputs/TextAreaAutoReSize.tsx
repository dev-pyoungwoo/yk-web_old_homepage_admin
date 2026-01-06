import * as React from "react";
import { ComponentProps, useEffect, useRef } from "react";

const TextAreaAutoReSize = (props: ComponentProps<"textarea">) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const classNames = props.className ? props.className : "";

  // 높이 자동 조절 함수
  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // 먼저 높이를 auto로 설정하여 스크롤 높이를 정확히 계산할 수 있게 함
    textarea.style.height = "auto";
    // 그런 다음 실제 콘텐츠 높이에 맞게 설정
    textarea.style.height = `${textarea.scrollHeight}px`;
  };

  // 컴포넌트 마운트 시 초기 높이 조절
  useEffect(() => {
    adjustHeight();
  }, []);

  // 값이 변경될 때마다 높이 조절
  useEffect(() => {
    adjustHeight();
  }, [props.value, props.defaultValue]);

  return (
    <textarea
      {...props}
      ref={textareaRef}
      className={`${classNames}`}
      onChange={(e) => {
        if (props.onChange) {
          props.onChange(e);
        }
        // 내용 변경 시 높이 조절
        adjustHeight();
      }}></textarea>
  );
};

TextAreaAutoReSize.displayName = "TextAreaAutoReSize";

export default TextAreaAutoReSize;
