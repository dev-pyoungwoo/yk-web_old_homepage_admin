"use client";

import { useMessageStore } from "@/store/MessageStore";
import SnackBar from "@/components/message/SnackBar";
import Alert from "@/components/message/Alert";
import Confirm from "@/components/message/Confirm";

const Messages = () => {
  const { type, message, show, delay, title, actions, callback } =
    useMessageStore();
  const { close } = actions;
  return (
    <>
      <SnackBar
        show={show && type === "snack"}
        close={close}
        message={message}
        delay={delay}
      />

      <Alert
        show={show && type === "alert"}
        close={close}
        message={message}
        callback={callback} 
      />

      <Confirm
        show={show && type === "confirm"}
        title={title}
        close={close}
        message={message}
        callback={callback}
      />
    </>
  );
};

export default Messages;
