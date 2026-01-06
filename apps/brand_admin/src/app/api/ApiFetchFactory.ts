import { apiFetch } from "@/app/api/ApiFetch";
import { ServiceResponse } from "@/app/api/types";

type ID = number;

const getUrl = (context: string) => {
  const findIndex = context.lastIndexOf("/");

  return context.length - 1 === findIndex
    ? context.substring(0, findIndex)
    : context;
};

const getIdUrl = (id: ID | string, url: string) =>
  getUrl(url) + queryStringCheck(id);

const queryStringCheck = (id: ID | string) => {
  return typeof id === "string" && id.startsWith("?") ? id : "/" + id;
};

export const apiFetchFactory = (context: string) => {
  return {
    get: async <T>(id?: ID | string, option?: RequestInit) => {
      return (await apiFetch(
        id ? getIdUrl(id, context) : context,
        option
      )) as ServiceResponse<T>;
    },
    post: async <T>(data: unknown, option?: RequestInit) => {
      return (await apiFetch(context, {
        method: "POST",
        body: JSON.stringify(data),
        ...option,
      })) as ServiceResponse<T>;
    },
    put: async <T>(id: ID, data: unknown, option?: RequestInit) => {
      return (await apiFetch(getIdUrl(id, context), {
        method: "PUT",
        body: JSON.stringify(data),
        ...option,
      })) as ServiceResponse<T>;
    },
    patch: async <T>(id: ID, data: unknown, option?: RequestInit) => {
      return (await apiFetch(getIdUrl(id, context), {
        method: "PATCH",
        body: JSON.stringify(data),
        ...option,
      })) as ServiceResponse<T>;
    },
    delete: async <T>(id: ID, option?: RequestInit) => {
      return (await apiFetch(getIdUrl(id, context), {
        method: "DELETE",
        ...option,
      })) as ServiceResponse<T>;
    },
  };
};

//MultiPart Form 데이터 전송
// 기존 apiFetch 코드 수정
export const MultiPartApiFetchFactory = (context: string) => {
  return {
    post: async <T>(data: FormData, option?: RequestInit) => {
      // Content-Type을 자동 설정하도록 옵션에서 제거
      return (await apiFetch(context, {
        method: "POST",
        body: data, // FormData는 그대로 넣음
        ...option,
      })) as ServiceResponse<T>;
    },

    patch: async <T>(id: ID, data: FormData, option?: RequestInit) => {
      return (await apiFetch(id ? getIdUrl(id, context) : context, {
        ...option, // option 먼저 펼치고
        method: "PATCH",
        body: data, // FormData
        // headers는 수정하지 않음: FormData는 브라우저가 알아서 처리
      })) as ServiceResponse<T>;
    },
  };
};
