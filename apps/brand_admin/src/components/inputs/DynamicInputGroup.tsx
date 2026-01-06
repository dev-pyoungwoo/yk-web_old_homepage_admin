import { ReactNode, useState } from "react";
import IconButton from "@/components/buttons/IconButton";
import minus from "@/../public/icon/minus.svg";
import plus from "@/../public/icon/plus.svg";

/** InputActions 컴포넌트 */
type InputActionsProps = {
  isLast: boolean; // 현재 필드가 마지막 필드인지 여부
  onDelete: () => void; // 필드 삭제 함수
  onAdd: () => void; // 필드 추가 함수
  showDelete: boolean; // 삭제 버튼 표시 여부
};

const InputActions = ({
  isLast,
  onDelete,
  onAdd,
  showDelete,
}: InputActionsProps) => {
  return (
    <div className="flex gap-[1rem] my-3">
      {showDelete && (
        <IconButton
          icon={minus}
          className="border-[1px] border-solid border-gray-300"
          onClick={onDelete}
        />
      )}
      {isLast && (
        <IconButton
          icon={plus}
          className="border-[1px] border-solid border-gray-300"
          onClick={onAdd}
        />
      )}
    </div>
  );
};

/** InputItem 타입 -> 수정 가능~!! */
type InputItemProps = {
  id: number;
  value: string;
  isVisible: boolean;
};

/** DynamicInputGroup Props */
type DynamicInputGroupProps = {
  data: InputItemProps[]; // 상위에서 내려받는 초기데이터
  children: (
    // Render Props 형태 -> 부모가 렌더링 할 수 있도록 전달
    item: InputItemProps,
    onChange: (value: string) => void
  ) => ReactNode;
};

/** DynamicInputGroup 컴포넌트 */
const DynamicInputGroup = ({ data, children }: DynamicInputGroupProps) => {
  const [inputs, setInputs] = useState<InputItemProps[]>(
    data.length > 0
      ? data.map((item) => ({ ...item, isVisible: true }))
      : [{ id: 0, value: "", isVisible: true }]
  );

  const [idCounter, setIdCounter] = useState<number>(
    data.length > 0 ? Math.max(...data.map((item) => item.id)) + 1 : 1
  );

  // 동적 태그 추가
  const handleAddInput = () => {
    setInputs((prev) => [
      ...prev,
      { id: idCounter, value: "", isVisible: true },
    ]);
    setIdCounter((prev) => prev + 1);
  };

  // 동적 태그 삭제
  const handleDeleteInput = (id: number) => {
    setInputs((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isVisible: false } : item
      )
    );
  };

  const handleInputChange = (id: number, value: string) => {
    setInputs((prev) =>
      // 해당 id의 입력값 변경
      prev.map((item) => (item.id === id ? { ...item, value } : item))
    );
  };

  return (
    <div className="flex flex-col gap-[1rem]">
      {inputs
        .filter((item) => item.isVisible) // `isVisible`이 `true`인 항목만 렌더링
        .map((item, index) => (
          <div
            className="grid grid-cols-2 gap-[2rem] items-center"
            key={item.id}>
            {children(item, (value) => handleInputChange(item.id, value))}

            <InputActions
              isLast={index === inputs.filter((i) => i.isVisible).length - 1}
              showDelete={inputs.filter((i) => i.isVisible).length > 1}
              onDelete={() => handleDeleteInput(item.id)}
              onAdd={handleAddInput}
            />
          </div>
        ))}
    </div>
  );
};

export default DynamicInputGroup;
