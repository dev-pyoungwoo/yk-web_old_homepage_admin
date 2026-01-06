import SearchField from "@/components/box/SearchFieldBox";
import { CommonSelectProps } from "@/components/inputs/types";
import Select from "@/components/inputs/Select";

const SearchSelectBox = ({
  label,
  children,
  items,
  ...props
}: CommonSelectProps) => {
  return (
    <SearchField {...label}>
      <Select items={items} {...props} />
      {children}
    </SearchField>
  );
};

export default SearchSelectBox;
