import { BoardBase, SaveBoard } from "@/app/api/types";
import { MultiPartApiFetchFactory } from "../../ApiFetchFactory";

const api = MultiPartApiFetchFactory("/board/bulk_upload");

export const BoardBatchUpload = async (
  boardList: BoardBase<SaveBoard>[],
  file: File | null
) => {
  const formData = new FormData();
  formData.append(
    "data",
    new Blob([JSON.stringify(boardList)], { type: "application/json" })
  );
  if (file) {
    formData.append("zip", file);
  }
  return await api.post(formData);
};
