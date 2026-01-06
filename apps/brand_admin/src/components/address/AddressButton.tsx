import KaKaoAddressButton, {
  KaKaoAddressProps,
} from "@/components/address/KakaoAddressButton";

const AddressButton = ({
  onChange,
}: {
  onChange: (data: KaKaoAddressProps) => void;
}) => {
  return <KaKaoAddressButton onChange={onChange} />;
};

export default AddressButton;
