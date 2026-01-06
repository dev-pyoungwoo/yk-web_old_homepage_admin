import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import { CustomDataType, MultiSelectItem } from "@/app/lawyer/types";
import { Select } from "@/components/inputs";
import MultiSelectV2 from "@/components/inputs/MultiSelectV2";
import { useEffect, useState } from "react";

interface DynamicMultiSelectGroupProps {
  data: number[];
}

const DynamicMultiSelectGroup = ({ data }: DynamicMultiSelectGroupProps) => {
  const [commonDepth, setCommonDepth] = useState<CustomDataType[]>([]);
  const [, setChildeDepth] = useState<(number | string)[]>([]);

  useEffect(() => {
    CommonCodeFindByGroupCode([
      "BUSINESS_CATEGORY_1",
      // "BUSINESS_CATEGORY_2",
    ]).then((response) => {
      console.log(data);
      setCommonDepth(
        data && data.length > 0
          ? response.data?.BUSINESS_CATEGORY_1?.filter((item) =>
              item.children.some((child) => data.includes(Number(child.id)))
            ) // `data`에 포함된 자식을 필터링
              .map((item): CustomDataType => {
                console.log(item);
                return {
                  id: item.id,
                  text: item.name,
                  depths: item.children
                    .filter((child) => data.includes(Number(child.id))) // `data`에 포함된 ID만 필터링
                    .map((child): MultiSelectItem => {
                      // 필터링된 항목만 매핑
                      return {
                        id: Number(child.id), // ID
                        text: child.name, // 이름
                      };
                    }),
                };
              }) || [] // 부모 아이디 추출
          : []
      );

      /* 선택 순으로 노출됨
      setCommonDepth(
        data && data.length > 0
          ? response.data?.BUSINESS_CATEGORY_1?.filter((item) =>
              item.children.some((child) => data.includes(Number(child.id)))
            )
              .sort((a, b) => {
                // 각 부모 항목에서 data 배열에 포함된 첫 번째 자식의 인덱스를 찾습니다
                const aIndex = Math.min(
                  ...a.children
                    .filter((child) => data.includes(Number(child.id)))
                    .map((child) => data.indexOf(Number(child.id)))
                );
                const bIndex = Math.min(
                  ...b.children
                    .filter((child) => data.includes(Number(child.id)))
                    .map((child) => data.indexOf(Number(child.id)))
                );
                // data 배열에서 먼저 나타나는 자식을 가진 부모를 먼저 표시
                return aIndex - bIndex;
              })
              .map((item): CustomDataType => {
                return {
                  id: item.id,
                  text: item.name,
                  depths: item.children
                    .filter((child) => data.includes(Number(child.id)))
                    .sort(
                      (a, b) =>
                        // data 배열 순서대로 자식 항목들도 정렬
                        data.indexOf(Number(a.id)) - data.indexOf(Number(b.id))
                    )
                    .map((child): MultiSelectItem => {
                      return {
                        id: Number(child.id),
                        text: child.name,
                      };
                    }),
                };
              }) || []
          : []
      );
       */
    });
  }, [data]);

  return (
    <div className="flex gap-[0.5rem] items-center   text-2xl">
      <div className={"flex flex-col gap-[1rem]"}>
        {data && data.length > 0 ? (
          commonDepth.map((item) => (
            <div key={item.id} className={"flex gap-[1rem] items-center"}>
              <div>
                <Select
                  disabled={true}
                  className={"w-[41.2rem] h-[4.8rem]"}
                  items={commonDepth}
                  value={item.id === null ? undefined : item.id}
                />
              </div>

              <div
                className={"w-[10rem] h-[3rem] flex items-center gap-[.5rem]"}>
                <MultiSelectV2
                  disabled={true}
                  items={item.depths} //전체값
                  onChange={setChildeDepth} //변경시키는값
                  values={item.depths.map((item) => {
                    return item.id;
                  })} //선택된값
                />
              </div>
            </div>
          ))
        ) : (
          <div>
            <Select
              disabled={true}
              className={"w-[41.2rem] h-[4.8rem]"}
              items={[{ id: 0, text: "선택해주세요" }]}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DynamicMultiSelectGroup;
