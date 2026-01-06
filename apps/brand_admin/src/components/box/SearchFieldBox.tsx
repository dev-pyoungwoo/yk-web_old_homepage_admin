import CheckIcon from "@/assets/icon/CheckIcon";
import { SearchLabelProps } from "@/components/search/types";

const SearchFieldBox = ({
  title,
  width = "12rem",
  required,
  children,
  contentsClassName,
  className,
  ...props
}: SearchLabelProps) => {
  return (
    <div className={``}>
      <div className={`flex items-center`}>
        <label
          className={`h-full flex items-center text-body4-semi text-gray-500  ${className}`}
          style={{ width }}
          {...props}>
          {title}
          {required && (
            <span className={`ml-[.5rem]`}>
              <CheckIcon />
            </span>
          )}
        </label>
        <div className={`w-full flex items-center px-[1.5rem] pl-[1rem]`}>
          <div className={`w-full h-full  ${contentsClassName}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchFieldBox;
