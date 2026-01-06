import { ComponentProps } from "react";

const TextArea = (props: ComponentProps<"textarea">) => {
  const classNames = props.className ? props.className : "";
  return (
    <textarea
      {...props}
      ref={props.ref}
      className={`flex-1 bg-white text-label2-regular w-full rounded-md shadow-sm transition-colors 
      file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground 
      placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 
      min-h-[10rem] resize-none ${classNames}`}></textarea>
  );
};

export default TextArea;
