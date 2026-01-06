import { LabelFieldBox, TextGroup } from "@/components/box";
import TiptapEditor from "@/components/editor/TiptapEditor";
import { useNotice } from "../hooks/useNotice";

const Notice = ({ notice, handleChange }: ReturnType<typeof useNotice>) => {
  return (
    <div>
      <TextGroup>
        <LabelFieldBox title="내용">
          <TiptapEditor
            height={500}
            defaultValue={notice.content}
            onChange={(value) => handleChange("content", value)}
          />
        </LabelFieldBox>
      </TextGroup>
    </div>
  );
};

export default Notice;
