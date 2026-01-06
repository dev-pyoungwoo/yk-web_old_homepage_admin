"use client";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import SearchCheckBox from "@/components/search/SearchCheckBox";
import {
  CommonCodeFindByGroupCode,
  CommonCodeResultProps,
} from "@/app/api/service/commonCodeApi";
import { CheckBoxDataType } from "@/components/inputs";

/**
 * 상위 컴포넌트에서 전달할 props 타입
 */
export type CheckBoxBundleProps = {
  initOptions: Record<string, CommonCodeResultProps[]>;
};

type State = Record<string, CheckBoxDataType[]>;

const SearchCheckBoxBundle = forwardRef(
  ({ initOptions }: CheckBoxBundleProps, ref) => {
    const [labels, setLabels] = useState<Record<string, string>>();

    // 라벨 데이터 추출
    useEffect(() => {
      const fetchData = async () => {
        const result = await CommonCodeFindByGroupCode(["LABEL_CODE_1"]);
        const data = result.data?.LABEL_CODE_1 ?? [];
        const labelMap = data.reduce<Record<string, string>>((acc, item) => {
          acc[item.code] = item.name;
          return acc;
        }, {});

        setLabels(labelMap);
      };

      void fetchData();
    }, [initOptions]);

    // 전체 데이터 상태관리
    const [state, setState] = useState<State>(
      groupByGroupCodeWithAll(initOptions)
    );

    // 체크박스 handler
    const handleCheckboxChange = useCallback(
      (
        groupKey: string,
        targetId: string | number | null,
        checked: boolean
      ) => {
        if (targetId == null) {
          console.warn("Invalid targetId: null or undefined detected");
          return;
        }

        setState((prev) => ({
          ...prev,
          [groupKey]: updateGroupState(prev[groupKey], targetId, checked),
        }));
      },
      []
    );

    // 부모에게 데이터 전달하는 Handler
    useImperativeHandle(ref, () => ({
      // getState() return 데이터 정의
      getState: (): Record<string, (string | number)[]> => {
        return mapStateToCheckedValues(state);
      },
    }));

    return (
      <div className="flex flex-col gap-[1.5rem]">
        {Object.keys(state).map((key) =>
          state[key]?.length > 0 ? (
            <SearchCheckBox
              key={key}
              type="state"
              label={{ title: labels?.[key] || "" }}
              items={state[key]}
              onChange={(data) =>
                handleCheckboxChange(key, data.id, data.checked as boolean)
              }
            />
          ) : null
        )}
      </div>
    );
  }
);

SearchCheckBoxBundle.displayName = "SearchCheckBoxBundle";

export default SearchCheckBoxBundle;

/**
 * 특정 그룹의 상태를 업데이트
 * @param group 현재 그룹 데이터
 * @param targetId 체크박스를 클릭한 항목의 id
 * @param checked 변경된 체크 여부
 */
function updateGroupState(
  group: CheckBoxDataType[] = [],
  targetId: string | number,
  checked: boolean
): CheckBoxDataType[] {
  return group.map((item) => {
    if (targetId === "ALL" && checked) {
      // "전체" 체크 시
      return { ...item, checked: item.id === "ALL" };
    }

    if (item.id === "ALL") {
      // 개별 항목 체크 시 "전체"는 무조건 false
      return { ...item, checked: false };
    }

    // 기본: 해당 항목만 업데이트
    return item.id === targetId ? { ...item, checked } : item;
  });
}

/**
 * 그룹 데이터를 초기화하고 "전체" 항목 추가
 */
function groupByGroupCodeWithAll(
  initOptions: Record<string, CommonCodeResultProps[]>
): State {
  const state: State = {};
  Object.keys(initOptions).forEach((group) => {
    state[group] = [
      {
        id: "ALL",
        text: "전체",
        checked: true,
      },
      ...(initOptions[group] || []).map((item: CommonCodeResultProps) => ({
        id: item.id,
        text: item.name,
        checked: false,
      })),
    ];
  });

  return state;
}

/**
 * 상태를 부모에게 전달하기 위한 형식으로 변환
 */
function mapStateToCheckedValues(
  state: State
): Record<string, (string | number)[]> {
  return Object.entries(state).reduce(
    (acc, [key, items]) => {
      const isAllChecked = items.some(
        (item) => item.id === "ALL" && item.checked
      );

      acc[key] = items
        .filter((item) => {
          if (isAllChecked) {
            return item.id !== "ALL" && item.id != null;
          } else {
            return item.checked && item.id != null;
          }
        })
        .map((item) => item.id as string | number);

      return acc;
    },
    {} as Record<string, (string | number)[]>
  );
}
