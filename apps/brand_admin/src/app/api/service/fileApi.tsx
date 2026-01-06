import { ServiceResponse } from "@/app/api/types";
import { apiFetch } from "@/app/api/ApiFetch";

const BaseUrl = "/common";

/**
 * 파일 업로드
 * @param file  업로드 파일
 */
export const fileUpload = async (file: File) => {
  if (!file) return;

  const formData = new FormData();
  formData.append("uploadFile", file);
  return (await apiFetch(`${BaseUrl}/file_upload`, {
    method: "POST",
    body: formData,
  })) as ServiceResponse<string>;
};
