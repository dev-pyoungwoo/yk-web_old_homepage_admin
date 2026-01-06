import KaKaoAddressButton, {
  KaKaoAddressProps,
} from "@/components/address/KakaoAddressButton";
import { Input } from "../inputs";
import { Ref, useImperativeHandle, useRef, useState } from "react";
import { AddressRefType } from "./types";

const Address = ({
  zipCode,
  address,
  addressDetail,
  ref,
}: {
  zipCode?: string;
  address?: string;
  addressDetail?: string;
  ref: Ref<AddressRefType>;
}) => {
  const [selectedData, setSelectedData] = useState<KaKaoAddressProps>();
  const zipCodeRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const addressDetailRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    getAddress: () => {
      return {
        zipcode: zipCodeRef.current?.value || "",
        address: addressRef.current?.value || "",
        addressDetail: addressDetailRef.current?.value || "",
      };
    },
    getKakaoAddress: () => selectedData,
  }));

  return (
    <div className={`flex flex-col gap-[1rem]`}>
      <div className={`flex gap-[1rem]`}>
        <Input
          ref={zipCodeRef}
          type={"number"}
          className={`max-w-[20rem]`}
          defaultValue={zipCode}
        />
        <Input ref={addressRef} defaultValue={address} />
        <KaKaoAddressButton
          onChange={(data) => {
            if (zipCodeRef.current) zipCodeRef.current.value = data.zonecode;
            if (addressRef.current) {
              addressRef.current.value =
                data[
                  data.userSelectedType === "J" ? "jibunAddress" : "address"
                ];
            }
            setSelectedData(data);
          }}
        />
      </div>
      <Input ref={addressDetailRef} defaultValue={addressDetail} />
    </div>
  );
};

export default Address;
