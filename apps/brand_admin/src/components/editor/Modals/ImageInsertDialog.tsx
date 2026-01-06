"use client";

/* ---------- ImageInsertDialog.tsx ---------- */
import { ChangeEvent, useState } from "react";
import type { Editor } from "@tiptap/core"; // ✅ 명확한 타입
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { fileUpload } from "@/app/api/service/fileApi";

type Mode = "url" | "file";

interface ImageInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editor: Editor | null;
  textStyle: string;
  insertType?: "banner" | "card";
}

const onNumberChange =
  (setter: (v: number | "") => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.trim();
    if (raw === "") return setter("");
    const n = Number(raw);
    if (!Number.isNaN(n) && n >= 0) setter(Math.floor(n));
  };

export default function ImageInsertDialog({
  open,
  onOpenChange,
  editor,
  textStyle,
}: ImageInsertDialogProps) {
  const [mode, setMode] = useState<Mode>("url");
  const [type, setType] = useState<"banner" | "card">("banner");
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  /* ---------- helpers ---------- */
  const reset = () => {
    setUrl("");
    setAlt("");
    setLink("");
    setSelectedFile(null);
    setWidth("");
    setHeight("");
    setLoading(false);
  };

  const [width, setWidth] = useState<number | "">("");
  const [height, setHeight] = useState<number | "">("");

  /* 업로드 + 삽입 통합 */
  const uploadAndInsert = async () => {
    if (!selectedFile) return;
    setLoading(true);
    try {
      const res = await fileUpload(selectedFile);
      const imageUrl = res?.data
        ? process.env.NEXT_PUBLIC_IMG_BASE_URL + res?.data
        : "";
      insertImage(imageUrl);
    } catch (err) {
      console.error(err);
      alert("업로드 실패 🥲");
    } finally {
      setLoading(false);
    }
  };

  const insertImage = (src: string) => {
    if (!editor) return;

    const w = width === "" ? undefined : width;
    const h = height === "" ? undefined : height;

    // 이미지 속성 설정 - href 추가
    const imageAttrs = {
      src,
      alt,
      title: alt,
      href: link.trim() !== "" ? link : undefined, // href 속성 직접 추가
      ...(w ? { width: w } : {}),
      ...(h ? { height: h } : {}),
    };

    if (type === "card") {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "imageCard",
          attrs: imageAttrs,
        })
        .run();
    } else {
      // 배너 이미지 삽입
      editor
        .chain()
        .focus()
        .insertContent({
          type: "image",
          attrs: imageAttrs,
        })
        .run();
    }

    reset();
    onOpenChange(false);
  };

  // URL로 삽입
  const insertFromUrl = () => {
    if (!url.trim()) return;
    insertImage(url.trim());
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) reset();
      }}>
      <DialogContent className={`sm:max-w-[420px] ${textStyle}`}>
        <DialogHeader>
          <DialogTitle className={`${textStyle}`}>이미지 삽입</DialogTitle>
        </DialogHeader>

        <Tabs
          value={type}
          onValueChange={(v) => setType(v as "banner" | "card")}>
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="banner">일반 이미지</TabsTrigger>
            <TabsTrigger value="card">이미지 카드</TabsTrigger>
          </TabsList>
        </Tabs>

        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="file">파일 업로드</TabsTrigger>
          </TabsList>

          <TabsContent value="url" className="space-y-3 pt-3">
            <div className="space-y-1">
              <label className=" font-medium">이미지 URL</label>
              <input
                type="text"
                placeholder="https://example.com/image.png"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full border rounded px-3 py-2 "
              />
            </div>
          </TabsContent>

          <TabsContent value="file" className="space-y-3 pt-3">
            <div className="space-y-1">
              <label className=" font-medium">이미지 파일</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setSelectedFile(f);
                }}
                className="w-full "
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* 공통 옵션 */}
        <div className="space-y-3 pt-3">
          <div className="space-y-1">
            <label className=" font-medium">대체 텍스트(alt)</label>
            <input
              type="text"
              placeholder="이미지 설명"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              className="w-full border rounded px-3 py-2 "
            />
          </div>

          <div className="space-y-1">
            <label className=" font-medium">링크(선택)</label>
            <input
              type="text"
              placeholder="https://example.com"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full border rounded px-3 py-2 "
            />
          </div>

          {/* 추가: 사이즈(선택) */}
          <div className="space-y-1">
            <label className=" font-medium">크기(선택, px)</label>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                placeholder="가로(px)"
                value={width}
                onChange={onNumberChange(setWidth)}
                className="w-full border rounded px-3 py-2 "
              />
              <input
                type="number"
                min={0}
                placeholder="세로(px)"
                value={height}
                onChange={onNumberChange(setHeight)}
                className="w-full border rounded px-3 py-2 "
              />
            </div>
            <p className="text-muted-foreground">
              비워두면 원본 크기로 삽입됩니다.
            </p>
          </div>
        </div>

        <DialogFooter className={`pt-3`}>
          <Button
            type="button"
            variant="outline"
            size="xxl"
            className={textStyle}
            onClick={() => {
              reset();
              onOpenChange(false);
            }}>
            취소
          </Button>

          {mode === "url" ? (
            <Button
              type="button"
              variant="outline"
              size="xxl"
              onClick={insertFromUrl}
              className={textStyle}
              disabled={loading || !url.trim()}>
              삽입
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="xxl"
              onClick={uploadAndInsert}
              className={textStyle}
              disabled={loading || !selectedFile}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  업로드 중...
                </>
              ) : (
                "업로드 후 삽입"
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
