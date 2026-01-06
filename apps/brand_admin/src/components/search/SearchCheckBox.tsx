import CheckBox from "@/components/inputs/CheckBox";
import SearchFieldBox from "@/components/box/SearchFieldBox";
import { CommonCheckBoxProps } from "@/components/inputs/types";

const SearchCheckBox = ({ label, ...props }: CommonCheckBoxProps) => {
  return (
    <SearchFieldBox {...label}>
      <CheckBox {...props} />
    </SearchFieldBox>
  );
};

export default SearchCheckBox;
