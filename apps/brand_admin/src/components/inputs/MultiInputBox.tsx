import { Button } from "@/components/buttons";
import Input from "@/components/inputs/Input";
import { useMessageStore } from "@/store/MessageStore";
import { X } from "lucide-react";
import { ChangeEvent, useState } from "react";

type MultiInputBoxProps = {
  items: string[];
  onItemsChange: (newItems: string[]) => void;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  /** 최대 항목 개수 제한 (선택적) */
  maxItems?: number;
  /** 최대 항목 개수 초과 시 메시지 (선택적) */
  maxItemsMessage?: string;
};

export default function MultiInputBox({
  items,
  onItemsChange,
  maxItems = 6, // 기본값 6개
  maxItemsMessage = "최대 입력 개수를 초과했습니다.", // 기본 메시지
}: MultiInputBoxProps) {
  const [inputValue, setInputValue] = useState<string>("");
  const { actions } = useMessageStore();

  const handleKeyDown = (e: { key: string; preventDefault(): void }) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault();

      // 최대 항목 개수 확인
      if (items.length >= maxItems) {
        actions.alert(maxItemsMessage);
        return;
      }

      const updatedItems = [...items, inputValue.trim()];
      onItemsChange(updatedItems);
      setInputValue("");
    }
  };

  /**
   * 데이터 삭제
   */
  const removeItem = (item: number) => {
    const updatedItems = items.filter((_, idx) => idx !== item);
    onItemsChange(updatedItems);
  };

  return (
    <div className="w-full border rounded ">
      <div className="flex flex-wrap gap-2 mb-[1rem]">
        {items.length
          ? items?.map((item, index) => (
              <span
                key={index}
                className="bg-gray-200 px-2 py-1 rounded flex items-center gap-1">
                <Button
                  title={item}
                  className="text-xs text-primary-600 hover:opacity-80 !p-[0.5rem]"
                  handleClick={() => removeItem(index)}
                  // rightIcon={}
                >
                  <X className="w-[2rem] h-[2rem] text-danger_dark" />
                </Button>
              </span>
            ))
          : null}
      </div>

      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full outline-none"
        placeholder="입력 후 Enter를 눌러 추가"
      />
    </div>
  );
}
