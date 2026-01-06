import { useState } from "react";
import { Editor } from "@tiptap/react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface YoutubeInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editor: Editor | null;
  textStyle?: string;
}

interface YoutubeForm {
  url: string;
  width: number | "";
  height: number | "";
}

const DEFAULT_FORM: YoutubeForm = {
  url: "",
  width: 400,
  height: 250,
};

export default function YoutubeInsertDialog({
  open,
  onOpenChange,
  editor,
  textStyle = "",
}: YoutubeInsertDialogProps) {
  const [form, setForm] = useState<YoutubeForm>(DEFAULT_FORM);

  const onChange =
    (key: keyof YoutubeForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setForm((prev) => ({
        ...prev,
        [key]:
          key === "url"
            ? raw
            : raw === ""
              ? ""
              : isNaN(Number(raw))
                ? prev[key]
                : parseInt(raw, 10),
      }));
    };

  const insert = () => {
    if (!form.url || !editor) return;
    editor
      .chain()
      .focus()
      .setYoutubeVideo({
        src: form.url,
        width: form.width as number,
        height: form.height as number,
      })
      .run();
    setForm(DEFAULT_FORM);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`sm:max-w-[400px] ${textStyle}`}>
        <DialogHeader>
          <DialogTitle className={textStyle}>YouTube 삽입</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <input
            type="text"
            placeholder="YouTube 링크"
            className="w-full input"
            value={form.url}
            onChange={onChange("url")}
          />
          <input
            type="number"
            placeholder="너비(px)"
            className="w-full input"
            value={form.width}
            onChange={onChange("width")}
          />
          <input
            type="number"
            placeholder="높이(px)"
            className="w-full input"
            value={form.height}
            onChange={onChange("height")}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" size="xxl" onClick={insert}>
            삽입
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
