import DataContainer from "@/components/layout/DataContainer";
import InfoButton from "@/components/buttons/InfoButton";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import { ReactNode, useRef } from "react";
import { DataType, Input, Select } from "@/components/inputs";
import { SearchFieldBox } from "@/components/box";

type SearchLayoutProps = {
  children: ReactNode;
  className?: string;
  data?: DataType[];
  resetOnClick?: () => void; // 초기화 버튼 수행 함수 추가
  searchOnClick?: (
    selectValue: DataType["id"] | undefined,
    searchValue: string | undefined
  ) => void; // 검색 버튼 수행 함수 추가
  onChange?: (id: DataType["id"]) => void;
};

const SearchContainer = ({
  children,
  className,
  data,
  resetOnClick,
  searchOnClick,
  onChange,
}: SearchLayoutProps) => {
  const handleOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (onChange) {
      onChange(Number(e.target.value));
    }
  };
  const selectRef = useRef<HTMLSelectElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`flex flex-col gap-[2rem]`}>
      <DataContainer className={`[&]:px-[3rem] [&]:py-[2rem] ${className}`}>
        <div className={`flex flex-col gap-[1.5rem] `}>
          {children}
          <div className={`border-solid border-t-[0.1rem] border-gray-200`} />
          <SearchFieldBox
            title={"검색어 입력"}
            contentsClassName={"flex gap-[1rem]"}>
            {data ? (
              <Select
                items={data}
                ref={selectRef}
                className={`w-[16rem]`}
                onChange={(e) => handleOnChange(e)}></Select>
            ) : null}
            <Input
              className={`md:w-[50vh] md:flex-none sm:flex-1`}
              ref={inputRef}
              placeholder={"검색어를 입력해주세요"}
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  searchOnClick?.(
                    selectRef.current?.value,
                    inputRef.current?.value
                  );
              }}
            />
          </SearchFieldBox>
        </div>
      </DataContainer>
      <div className={`flex gap-[1.5rem] justify-center`}>
        <InfoButton
          title={"초기화"}
          className={`w-[12rem]`}
          onClick={resetOnClick}
        />
        <PrimaryButton
          title={"검색"}
          className={`w-[12rem] [&]:bg-primary-500 text-white hover:bg-primary-500 active:bg-primary-500`}
          onClick={() => {
            searchOnClick?.(selectRef.current?.value, inputRef.current?.value);
          }}
        />
      </div>
    </div>
  );
};

export default SearchContainer;
