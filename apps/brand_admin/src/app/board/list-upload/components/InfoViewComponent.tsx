import { BoardBase, SaveBoard } from "@/app/api/types";

export type BoardSaveWithBlackList = BoardBase<SaveBoard> & {
  isSave: boolean;
  isBlackList: boolean;
  blackListIncludeData: string[];
};

const ErrorComponent = ({
  boardList,
}: {
  boardList: BoardSaveWithBlackList[];
}) => {
  return (
    <InformationTypeComponent
      title="Error"
      type="ERROR"
      boardList={boardList.filter((item) => !item.isSave)}
    />
  );
};

const WarningComponent = ({
  boardList,
}: {
  boardList: BoardSaveWithBlackList[];
}) => {
  return (
    <InformationTypeComponent
      title="Warning"
      type="WARNING"
      boardList={boardList.filter(
        (item) =>
          item.isSave &&
          (item.lawyerIds?.find((lawyer: any) => typeof lawyer === "string") ||
            item.businessCategoryIds?.find(
              (businessCategory: any) => typeof businessCategory === "string"
            ))
      )}
    />
  );
};

const InformationTypeComponent = ({
  title,
  type,
  boardList,
}: {
  title: string;
  type: "ERROR" | "WARNING";
  boardList: BoardSaveWithBlackList[];
}) => {
  const colorInformation = {
    ERROR: "red",
    WARNING: "yellow",
  };

  return (
    <div>
      <h3
        className={`text-${colorInformation[type]}-500 text-4xl font-bold p-2`}>
        {title}
      </h3>
      <div className="flex flex-col gap-2">
        {boardList.map((item, index) => {
          const isBusinessCategoryError =
            typeof item.businessCategoryId !== "number";
          const isBranchInformationError =
            typeof item.branchInformation !== "number";
          const lawyer = item.lawyerIds?.filter(
            (lawyer: any) => typeof lawyer === "string"
          );
          const businessCategories = item.businessCategoryIds?.filter(
            (businessCategory: string | number) =>
              typeof businessCategory === "string"
          );

          return (
            <div
              key={index}
              className="flex flex-col gap-2 border border-solid border-gray-300 rounded-md p-2">
              <div className="flex flex-col gap-2">
                {item.isBlackList && (
                  <div className="flex gap-2 items-center text-4xl">
                    <h1 className="text-red-500 font-bold">등록 불가 단어</h1>
                    <span>-</span>
                    <ul className="flex gap-2">
                      {item.blackListIncludeData.map((data, index) => (
                        <li key={index}>
                          {data}{" "}
                          {index === item.blackListIncludeData.length - 1
                            ? ""
                            : "|"}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  제목:{" "}
                  <span className="text-red-500 font-bold">
                    {item.title ?? "값이 없습니다."}
                  </span>
                </div>
                {isBusinessCategoryError && (
                  <div>
                    2차 분야:{" "}
                    <span className="text-red-500 font-bold">
                      {item.businessCategoryId ?? "값이 없습니다."}
                    </span>
                  </div>
                )}
                {isBranchInformationError && (
                  <div>
                    사무소명:{" "}
                    <span className="text-red-500 font-bold">
                      {item.branchInformation ?? "값이 없습니다."}
                    </span>
                  </div>
                )}
                {businessCategories && businessCategories.length > 0 && (
                  <div>
                    연관 업무분야:{" "}
                    <span className="text-red-500 font-bold">
                      {businessCategories.join(", ") ?? "값이 없습니다."}
                    </span>
                  </div>
                )}
                {lawyer && lawyer.length > 0 && (
                  <div>
                    담당 변호사:{" "}
                    <span className="text-red-500 font-bold">
                      {lawyer.join(", ") ?? "값이 없습니다."}
                    </span>
                  </div>
                )}
              </div>
              <input
                type="checkbox"
                id={`toggle-json-${type.toLowerCase()}-${index}`}
                hidden
              />
              <label htmlFor={`toggle-json-${type.toLowerCase()}-${index}`}>
                📂 JSON 보기/숨기기
              </label>
              <div className="toggle-content overflow-auto">
                <pre>{JSON.stringify(item, null, 2)}</pre>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export { ErrorComponent, WarningComponent };
