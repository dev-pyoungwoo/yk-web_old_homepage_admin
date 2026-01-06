import { QnABoardSchemaType } from "@/app/api/service/board/type";
import { LabelFieldBox, TextGroup } from "@/components/box";
import { TextArea } from "@/components/inputs";
import { useQAHook } from "../hooks/qaLoungeHook";

const QALounge = ({ qa, setQa }: ReturnType<typeof useQAHook>) => {

  return (
    <div>
      <TextGroup>
        <LabelFieldBox title="질문">
          <TextArea
            value={qa.questionContent?.[0]}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setQa({
                ...qa,
                questionContent: [
                  e.target.value,
                  qa.questionContent?.[1] || "",
                ],
              })
            }
          />
        </LabelFieldBox>

        <LabelFieldBox title="답변">
          <TextArea
            value={qa.questionContent?.[1]}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setQa({
                ...qa,
                questionContent: [qa.questionContent?.[0], e.target.value],
              } as QnABoardSchemaType)
            }
          />
        </LabelFieldBox>
      </TextGroup>
    </div>
  );
};

export default QALounge;
