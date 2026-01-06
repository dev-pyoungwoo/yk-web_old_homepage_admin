import { create } from "zustand/react";

const getMsToSeconds = (ms: number) => ms * 1000;

type MessageTypes = "snack" | "alert" | "confirm";

export type MessageActions = {
  alert: (message: string, callback?: () => void) => void;
  snack: (message: string) => void;
  close: () => void;
  confirm: (
    message: string,
    action: () => void,
    option?: { title?: string }
  ) => void;
};

export type MessageOptionProps = {
  title?: string;
};

export type MessageProps = {
  show: boolean;
  message: string;
  delay: number;
  type: MessageTypes;
  callback?: () => void;
  actions: MessageActions;
} & MessageOptionProps;

export const useMessageStore = create<MessageProps>((setState, getState) => {
  return {
    show: false,
    message: "",
    delay: getMsToSeconds(0),
    type: "alert",
    actions: {
      alert: (message: string, callback?: () => void) => {
        if (getState().show) {
          setTimeout(() => {
            setState({ show: true, message, type: "alert", callback });
          }, 100);
        } else {
          setState({ show: true, message, type: "alert", callback });
        }
      },
      snack: (message: string) => {
        if (!getState().show) setState({ show: true, message, type: "snack" });
      },
      confirm: (
        message: string,
        callback: () => void,
        option?: MessageOptionProps
      ) => {
        if (!getState().show)
          setState({
            show: true,
            message,
            type: "confirm",
            callback,
            title: option?.title,
          });
      },
      close: () => {
        if (getState().show) setState({ show: false });
      },
    },
  };
});
