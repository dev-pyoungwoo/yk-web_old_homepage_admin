"use client";

import Papa from "papaparse";
import { useEffect, useMemo, useState } from "react";
import z from "zod";
import { BranchInformationResponseDTO } from "@/app/api/service/branchInformationApi";
import { CommonCodeResultProps } from "@/app/api/service/commonCodeApi";
import {
  useBranchInformationQuery,
  useCenterQuery,
  useCommonCodeQuery,
  useLawyerQuery,
} from "@/hooks/react-query-preload";
import {
  BoardSaveWithBlackList,
  ErrorComponent,
  WarningComponent,
} from "./InfoViewComponent";
import MultiInputBox from "@/components/inputs/MultiInputBox";
import {
  CsvDownloadButton,
  NormalButton,
  PrimaryButton,
} from "@/components/buttons";
import { Lawyer } from "@/app/api/service/lawyerApi";
import { CenterInformationResponseDTO } from "@/app/api/service/centerInformationApi";
import { useMessageStore } from "@/store/MessageStore";
import { BoardBatchUpload } from "@/app/api/service/board/batchUpload";
import LoadingWrapper from "@/components/common/LoadingWrapper";

const initValues = [
  "전담팀",
  "전문팀",
  "최선의 결과",
  "유리한 결과",
  "유리한 판결",
  "최고",
  "최대",
  "최적",
  "1월",
  "2월",
  "3월",
  "4월",
  "5월",
  "6월",
  "7월",
  "8월",
  "9월",
  "10월",
  "11월",
  "12월",
  "성공적",
  "전문적인",
];

const getSavedConvertBoardList = (boardList: BoardSaveWithBlackList[]) => {
  return boardList.filter((item) => {
    if (item.isSave) {
      item.businessCategoryIds = item.businessCategoryIds?.filter(
        (category) => typeof category === "number"
      );
      item.lawyerIds = item.lawyerIds?.filter(
        (lawyer) => typeof lawyer === "number"
      );
      return true;
    }
    return false;
  });
};

const DefaultUploadView = ({
  getSchema,
  type,
}: {
  type: "BUSINESS_CASE" | "CLIENT_REVIEW";

  getSchema: (
    commonCodes: CommonCodeResultProps[],
    lawyers: Lawyer[],
    branchInformations: BranchInformationResponseDTO[],
    centers: CenterInformationResponseDTO[],
    blackList: string[]
  ) => z.ZodSchema;
}) => {
  const { actions: messageActions } = useMessageStore();
  const commonCodeQuery = useCommonCodeQuery();
  const lawyerQuery = useLawyerQuery();
  const branchInformationQuery = useBranchInformationQuery();
  const centerQuery = useCenterQuery();
  const [originalCsvData, setOriginalCsvData] = useState<unknown[]>([]);
  const [boardList, setBoardList] = useState<BoardSaveWithBlackList[]>([]);
  const [blackList, setBlackList] = useState<string[]>(initValues);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const BoardSchema = useMemo(
    () =>
      z.array(
        getSchema(
          commonCodeQuery.data?.data ?? [],
          lawyerQuery.data?.data ?? [],
          branchInformationQuery.data?.data?.content ?? [],
          centerQuery.data?.data ?? [],
          blackList
        )
      ),
    [
      commonCodeQuery.data?.data,
      lawyerQuery.data?.data,
      branchInformationQuery.data?.data?.content,
      centerQuery.data?.data,
      blackList,
    ]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          console.log("csv data => ", results.data);
          const result = BoardSchema.safeParse(results.data);
          if (result.success) {
            setOriginalCsvData(results.data);
            setBoardList(result.data as unknown as BoardSaveWithBlackList[]);
            setBlackList([...blackList]); // useEffect용
          } else {
            console.log("result.error => ", result.error);
            messageActions.alert(
              "등록 할 수 없는 파일 입니다. 파일을 확인해주세요."
            );
          }
        },
      });
    }
  };

  useEffect(() => {
    if (originalCsvData.length === 0) return;

    const result = BoardSchema.safeParse(originalCsvData);
    if (result.success) {
      setBoardList(result.data as unknown as BoardSaveWithBlackList[]);
    }
  }, [blackList]);

  return (
    <LoadingWrapper isLoading={isLoading} text="저장 중입니다.">
      <div className="flex flex-col gap-[1rem]">
        <h2 className="text-4xl font-bold">등록 불가 단어 설정</h2>
        <MultiInputBox
          items={blackList}
          maxItems={100}
          onItemsChange={(items) => {
            setBlackList(items);
          }}
        />

        <div className="mt-[2rem] flex flex-col gap-[2rem]">
          {/* 총 개수, 저장 가능한 개수, 저장 불가능한 개수 */}
          <div className="flex justify-between items-center gap-2 py-[1rem]">
            <div>
              <h2 className="text-4xl font-bold">데이터 확인</h2>
            </div>
            <div className="flex gap-[2rem] text-2xl font-bold">
              <p>
                총 개수:{" "}
                <span className="text-primary-500">{boardList.length}</span>
              </p>
              <p>
                저장 가능한 개수:{" "}
                <span className="text-green-500">
                  {boardList.filter((item) => item.isSave).length}
                </span>
              </p>
              <p>
                저장 불가능한 개수:{" "}
                <span className="text-red-500">
                  {boardList.filter((item) => !item.isSave).length}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-[1rem]">
            {/* 판결문 이미지 파일 업로드 */}
            {type === "BUSINESS_CASE" && (
              <div className="flex gap-[2rem] items-center border border-1 border-solid border-gray-300 rounded-md p-[1rem]">
                <h2 className="text-2xl font-bold">
                  판결문 이미지 파일 업로드
                </h2>
                <input
                  className="flex-1 cursor-pointer"
                  type="file"
                  accept=".zip"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setFile(file);
                    }
                  }}
                />
              </div>
            )}

            {/* 업무사례 CSV 파일 업로드 */}

            <div className="flex gap-[2rem] items-center border border-1 border-solid border-gray-300 rounded-md p-[1rem]">
              <h2 className="text-2xl font-bold">CSV 파일 업로드</h2>
              <input
                className="flex-1 cursor-pointer"
                type="file"
                onChange={handleFileChange}
                accept=".csv"
              />
            </div>
          </div>

          <div className="flex flex-col gap-[2rem] max-h-[500px]">
            <div className="min-h-[150px] max-h-[250px] overflow-y-auto">
              <WarningComponent boardList={boardList} />
            </div>
            <div className="overflow-y-auto">
              <CsvDownloadButton
                title={"Error CSV 다운로드"}
                filename="blackListCheck.csv"
                data={originalCsvData
                  .map((rowData: unknown) => {
                    const blackListIncludeData: string[] = [];
                    Object.entries(rowData as Record<string, string>).forEach(
                      ([_, value]) => {
                        if (typeof value === "string") {
                          blackList.forEach((blackText) => {
                            if (
                              value
                                .toLowerCase()
                                .includes(blackText.toLowerCase())
                            ) {
                              if (!blackListIncludeData.includes(blackText)) {
                                blackListIncludeData.push(blackText);
                              }
                            }
                          });
                        }
                      }
                    );

                    return {
                      ...(rowData as Record<string, string>),
                      blackListIncludeData: blackListIncludeData.join(","),
                    };
                  })
                  .filter(
                    (rowData: unknown) =>
                      (rowData as { blackListIncludeData: string[] })
                        .blackListIncludeData.length > 0
                  )}
              />
              <ErrorComponent boardList={boardList} />
            </div>
          </div>

          <div className="flex justify-center">
            <PrimaryButton
              title={"저장"}
              disabled={
                boardList.length === 0 ||
                boardList.filter((item) => item.isSave).length === 0 ||
                (type === "BUSINESS_CASE" && !file)
              }
              size="lg"
              onClick={() => {
                messageActions.confirm("저장하시겠습니까?", () => {
                  setIsLoading(true);
                  BoardBatchUpload(getSavedConvertBoardList(boardList), file)
                    .then((res) => {
                      messageActions.alert("저장되었습니다.");
                    })
                    .finally(() => {
                      setIsLoading(false);
                    });
                });
              }}
            />
          </div>
        </div>
      </div>
    </LoadingWrapper>
  );
};

export default DefaultUploadView;
