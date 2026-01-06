import { KaKaoAddressProps } from "@/components/address/KakaoAddressButton";

export type AddressProps = {
  zipcode: string;
  address: string;
  addressDetail?: string;
};

export type AddressRefType = {
  getAddress: () => AddressProps;
  getKakaoAddress: () => KaKaoAddressProps | undefined;
};
