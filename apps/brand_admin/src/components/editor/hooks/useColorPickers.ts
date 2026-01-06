import { useState } from "react";
import { Editor } from "@tiptap/react";

export const useColorPickers = (editor: Editor | null) => {
  const [textColor, setTextColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffff00");
  const [active, setActive] = useState<"text" | "bg" | null>(null);

  const toggle = (target: "text" | "bg") =>
    setActive((prev) => (prev === target ? null : target));

  const apply = (type: "text" | "bg", color: string) => {
    if (!editor) return;
    if (type === "text") {
      setTextColor(color);
      editor.chain().focus().setColor(color).run();
    } else {
      setBgColor(color);
      editor.chain().focus().setHighlight({ color }).run();
    }
  };

  return { textColor, bgColor, active, toggle, apply };
};
