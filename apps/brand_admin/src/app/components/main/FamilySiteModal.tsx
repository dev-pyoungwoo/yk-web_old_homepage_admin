import { CloseableModal } from "@/components/modals/CloseableModal";
import * as React from "react";
import IconArrowUpRight from "@/../public/icon/arrow-up-right.svg";
import Button from "@/components/buttons/Button";
import { useId } from "react";

export type FamilySiteModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  data: {
    center: string;
    url: string;
  }[];
};

const FamilySiteModal = ({ title, data, ...props }: FamilySiteModalProps) => {
  const randomId = useId();
  return (
    <CloseableModal
      title={title}
      titleStyle="text-heading5 text-gray-900"
      {...props}>
      <div className="grid grid-cols-2 gap-[0.5rem]">
        {data?.map((item, index) => (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            key={randomId + index}>
            <Button
              title={item.center}
              className={`
                content-between h-[4.5rem] items-center justify-between w-full !px-[1rem] 
                !py-[0.5rem] text-left  rounded-[1rem] hover:border-primary-300 active:shadow-[inset_0rem_0rem_1rem_rgba(0,0,0,0.4)] border-b-gray-200 
                border-solid border-[1px]
              `}
              textStyles={"text-body4-regular text-gray-800"}
              rightIcon={IconArrowUpRight}
            />
          </a>
        ))}
      </div>
    </CloseableModal>
  );
};

export default FamilySiteModal;
