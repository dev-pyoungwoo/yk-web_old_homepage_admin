import { ReactNode } from "react";

type SearchBoxProps = {
  children: ReactNode;
};

const SearchBox = ({ children }: SearchBoxProps) => {
  return (
    <div
      className={`flex flex-col gap-[1.5rem] px-[2rem] py-[3rem] bg-gray-50 rounded-[1rem]`}>
      {children}
    </div>
  );
};

export default SearchBox;
