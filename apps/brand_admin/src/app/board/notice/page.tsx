"use client";

import { SaveContainerBox } from "@/components/box";
import DefaultBoardComponent, {
  useDefaultBoardComponentHook,
} from "../components/DefaultBoardComponent";
import Notice from "./components/Notice";
import { useNotice } from "./hooks/useNotice";

const NoticePage = () => {
  const defaultBoardComponentHook = useDefaultBoardComponentHook();
  const noticeHook = useNotice();

  return (
    <SaveContainerBox
      title="공지사항"
      validation={() => {
        noticeHook.validate();
        return true;
      }}
      onSave={async () => {
        console.log(noticeHook.notice);
      }}>
      <DefaultBoardComponent {...defaultBoardComponentHook} />
      <br />
      <br />
      <br />
      <Notice {...noticeHook} />
    </SaveContainerBox>
  );
};

export default NoticePage;
