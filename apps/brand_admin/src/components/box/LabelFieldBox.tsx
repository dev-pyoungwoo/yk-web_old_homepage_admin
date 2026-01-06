import { LabelProps } from "@/components/inputs/types";
import CheckIcon from "@/assets/icon/CheckIcon";

const getDynamicComponent = (
  width: string,
  isError: boolean,
  message?: string
) => {
  if (!message) return "";
  return (
    <p
      className={`mt-1 text-label3-regular ${isError ? "text-error" : "text-success"}`}>
      {message}
    </p>
  );
};

const LabelFieldBox = ({
  title,
  width = "15rem",
  message,
  required,
  isBottomBorder = true,
  isError = false,
  children,
  contentsClassName,
  className,
  ...props
}: LabelProps) => {
  const borderCss = isBottomBorder ? "" : "border-none";
  const errorCss = isError ? "error" : "";
  const dynamicComponent = getDynamicComponent(width, isError, message);
  return (
    <div
      id={errorCss}
      className={`items-center ${borderCss}`}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          const target = event.target as unknown as { tagName: string };
          if (target.tagName === "TEXTAREA") return;
          event.preventDefault();
        }
      }}>
      <div
        className={`flex items-center bg-gray-50 border-b border-solid border-gray-200`}>
        <label
          className={`min-w-[30rem] h-full flex items-center justify-center text-body4-semi text-gray-800 bg-gray-50 ${className}`}
          style={{ width }}
          {...props}>
          {title}
          {required && (
            <span className={`ml-[.5rem]`}>
              <CheckIcon />
            </span>
          )}
        </label>
        <div
          className={`w-full min-h-[7rem] flex flex-col justify-center gap-0.5 px-[1.5rem] py-[1rem] bg-white`}>
          <div className={`w-full h-full  ${contentsClassName}`}>
            {children}
          </div>
          {dynamicComponent}
        </div>
      </div>
    </div>
  );
};

export default LabelFieldBox;
