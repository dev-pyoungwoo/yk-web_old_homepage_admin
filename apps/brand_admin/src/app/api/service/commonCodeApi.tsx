import { apiFetchFactory } from "@/app/api/ApiFetchFactory";
import { ServiceResponse, UseStatus } from "@/app/api/types";

export type CommonCodeResultProps = {
  id: number | string;
  groupCode: string; //그룹 코드
  code: string; //코드
  name: string; //코드명
  description: string; //설명
  orderNumber: number; //순서
  useStatus: UseStatus;
  parentId: number;
  children: CommonCodeResultProps[];
  reference01?: string; // 키워드
};

export type CommonCodeSaveProps = {
  code: string; //코드
  name: string; //코드명
  groupCode: string; //그룹 코드
  description: string; //설명
  orderNumber: number; //순서
  parentId?: number; //부모 ID
  useStatus: UseStatus; // 사용 여부
  reference01?: string; // 키워드
};

const api = apiFetchFactory("/code");

export const CommonCodeSelect = async () => {
  return await api.get<CommonCodeResultProps[]>();
};

export const CommonCodeFindById = async (id: number) => {
  const response = await CommonCodeSelect();
  return new Promise<ServiceResponse<CommonCodeResultProps | undefined>>(
    (resolve) =>
      resolve({
        ...response,
        data: response.data.find((item) => item.id === id),
      })
  );
};

export const CommonCodeFindByGroupCode = async (
  groupCode: string[],
  isRoot?: boolean
) => {
  const response = await CommonCodeSelect();
  const data = response.data.reduce(
    (acc, item) => {
      // groupCode에 해당하는 데이터만 처리
      if (
        groupCode.includes(item.groupCode) &&
        (isRoot ? item.parentId > 0 : true)
      ) {
        if (!acc[item.groupCode]) {
          acc[item.groupCode] = []; // 아직 그룹이 없으면 초기화
        }
        acc[item.groupCode].push(item); // 해당 groupCode에 아이템 추가
      }
      return acc; // accumulator 반환
    },
    {} as Record<string, typeof response.data>
  );

  return new Promise<
    ServiceResponse<Record<string, typeof response.data> | undefined>
  >((resolve) => resolve({ ...response, data }));
};

export const CommonCodeCreate = async (props: CommonCodeSaveProps) => {
  return await api.post<CommonCodeResultProps>(props);
};

export const CommonCodeUpdate = async (
  id: number,
  props: CommonCodeSaveProps
) => {
  return await api.put<CommonCodeResultProps>(id, props);
};
