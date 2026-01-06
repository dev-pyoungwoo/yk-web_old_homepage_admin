"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createMenuMapping,
  MenuMappingInsert,
  MenuMappingResponse,
} from "@/app/api/service/admin/menuMapping";
import { DataType, Input, Select } from "@/components/inputs";
import MultiSelectV2 from "../../../../../components/inputs/MultiSelectV2";
import { menuSelectByAll, ResponseMenu } from "@/app/api/service/menuApi";
import { useRouter } from "next/navigation";

const mappingSchema = z.object({
  /** 그룹명 */
  groupName: z.string().min(1, "1글자 이상 그룹명을 지어주세요"),

  /** 부모값 */
  parentId: z.number().nullish(),

  /** 메뉴 ID */
  menuIds: z.array(z.number()).min(1, "1개 이상 항목이 필요합니다."),
});

type MappingFormData = z.infer<typeof mappingSchema>;

interface MenuMappingInsertFormProps {
  dataList: MenuMappingResponse[];
}

const MappingCreateForm = ({ dataList }: MenuMappingInsertFormProps) => {
  const router = useRouter();
  const [menus, setMenus] = useState<ResponseMenu[]>([]);
  const [parentMenus, setParentMenus] = useState<DataType[]>([]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MappingFormData>({
    resolver: zodResolver(mappingSchema),
  });

  useEffect(() => {
    Promise.all([menuSelectByAll(0, 0, true)]).then(([menuResponse]) => {
      const menus = menuResponse.data.content;
      setMenus(menus);
      //부모 메뉴
      setParentMenus([
        { id: "", name: "없음" },
        ...dataList
          .filter((item) => item.menuId === null)
          .map((item) => {
            return {
              id: item.id,
              name: item.groupName,
            };
          }),
      ]);
    });
  }, []);

  return (
    <>
      <SaveContainerBox<MenuMappingInsert>
        title={"메뉴-그룹 매핑 추가"}
        initialValues={{} as MenuMappingInsert}
        onSubmit={handleSubmit(async (data) => {
          try {
            const mappingData = {
              parentId: data.parentId,
              menuIds: Array.isArray(data.menuIds) ? data.menuIds : [],
              groupName: data.groupName,
            };
            const response = await createMenuMapping(
              mappingData as MenuMappingInsert
            );

            if (response.code === 200) {
              router.replace("/admin/menu/mapping");
            } else {
              alert("처리가 실패했습니다. 상태 코드:" + response.code);
              console.error("처리가 실패했습니다. 상태 코드:", response.code);
            }
          } catch (error) {
            alert("서버 요청 중 오류가 발생했습니다:" + error);
            console.error("서버 요청 중 오류가 발생했습니다:", error);
          }
        })}>
        <TextGroup>
          <LabelFieldBox
            title={"부모 폴더"}
            isError={!!errors.parentId}
            message={errors.parentId?.message}>
            <Controller
              name="parentId"
              control={control}
              render={({ field }) => (
                <Select
                  items={parentMenus}
                  textKey={"name"}
                  value={field.value || ""}
                  className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                  onChange={(item) => {
                    const value =
                      item.currentTarget.value === ""
                        ? null
                        : Number(item.currentTarget.value);
                    field.onChange(value); // Hook Form에도 값 업데이트
                  }}
                />
              )}
            />
          </LabelFieldBox>
          <LabelFieldBox
            className={"z-100"}
            title={"그룹명"}
            isError={!!errors.groupName}
            message={errors.groupName?.message}>
            <Input
              {...register("groupName")}
              className={"flex-none w-[38rem] h-[4.8rem]"}
              placeholder={"그룹명을 입력해주세요"}
            />
          </LabelFieldBox>

          <LabelFieldBox
            title={"메뉴 선택"}
            isError={!!errors.menuIds}
            message={errors.menuIds?.message}
            contentsClassName={`flex gap-[1rem] items-center absolute h-[0.01rem]`}>
            <Controller
              control={control}
              name={"menuIds"}
              render={({ field }) => (
                <MultiSelectV2
                  textKey={"name"}
                  items={menus} //전체값
                  values={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {/* 오류 메시지를 별도로 표시 */}
            {errors.menuIds && (
              <div className="text-red-500 mt-16 text-sm">
                {errors.menuIds.message}
              </div>
            )}
          </LabelFieldBox>
        </TextGroup>
      </SaveContainerBox>
    </>
  );
};

export default MappingCreateForm;
