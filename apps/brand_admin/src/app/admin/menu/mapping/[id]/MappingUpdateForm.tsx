"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MenuMappingInsert,
  MenuMappingResponse,
  MenuMappingUpdate,
  updateMenuMapping,
} from "@/app/api/service/admin/menuMapping";
import { DataType, Input, Select } from "@/components/inputs";
import MultiSelectV2 from "../../../../../components/inputs/MultiSelectV2";
import { menuSelectByAll, ResponseMenu } from "@/app/api/service/menuApi";
import { router } from "next/client";

const mappingSchema = z.object({
  /** 그룹명 */
  groupName: z.string().min(1, "1글자 이상 그룹명을 지어주세요"),

  /** 부모값 */
  parentId: z.number().nullish(),

  /** 메뉴 ID */
  menuIds: z.array(z.number()),
});

type MappingFormData = z.infer<typeof mappingSchema>;

interface MenuMappingUpdateFormProps {
  data: MenuMappingResponse;
  dataList: MenuMappingResponse[];
}

const MappingCreateForm = ({ data, dataList }: MenuMappingUpdateFormProps) => {
  const id = data.id;
  const [menus, setMenus] = useState<ResponseMenu[]>([]);
  const [parentMenus, setParentMenus] = useState<DataType[]>([]);
  console.log("dataList", dataList);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<MappingFormData>({
    resolver: zodResolver(mappingSchema),
    // defaultValues: {
    //   parentId: data.parentId,
    //   menuIds: data.children.map((item) => {
    //     return Number(item.menuId);
    //   }),
    //   groupName: data.groupName,
    // },
  });

  useEffect(() => {
    Promise.all([menuSelectByAll(0, 0, true)]).then(([menuResponse]) => {
      const menus = menuResponse.data.content;

      //부모 메뉴
      setParentMenus([
        { id: "", name: "없음" },
        ...dataList
          .filter((item) => item.menuId === null && item.id !== data.id)
          .map((item) => {
            return {
              id: item.id,
              name: item.groupName,
            };
          }),
      ]);

      console.log(
        "children",
        data.children
          .filter((item) => item.menuId !== null)
          .map((item) => Number(item.menuId))
      );

      //메뉴
      setMenus(menus);
      setValue("groupName", data.groupName);
      setValue("parentId", data.parentId);
      setValue(
        "menuIds",
        data.children
          .filter((item) => item.menuId !== null)
          .map((item) => Number(item.menuId))
      );
    });
  }, []);

  return (
    <>
      <SaveContainerBox<MenuMappingInsert>
        title={"메뉴-그룹 매핑 추가"}
        initialValues={{} as MenuMappingInsert}
        onSubmit={handleSubmit(async (data) => {
          console.log("통과안됨", data);
          console.log("id", id);
          try {
            const mappingData = {
              menuIds: Array.isArray(data.menuIds) ? data.menuIds : [],
              parentId: data.parentId,
              groupName: data.groupName,
            };

            const response = await updateMenuMapping(
              id,
              mappingData as MenuMappingUpdate
            );

            if (response.code === 200) {
              // router.replace("/admin/menu/mapping");
              location.reload();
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
                  value={
                    field.value === null
                      ? Number(parentMenus?.[0]?.id) || ""
                      : field.value
                  }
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
            contentsClassName={`flex gap-[1rem] items-center absolute h-[0.00001rem]`}>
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
