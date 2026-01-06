"use client";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus } from "lucide-react";
import { PRESETS } from "@/app/meta-scripts/presets";

export function TagStringList({
  title,
  value,
  onChange,
}: {
  title?: string;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const add = (prefill = "") => onChange([...(value || []), prefill]);
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  const update = (i: number, v: string) =>
    onChange(value.map((it, idx) => (idx === i ? v : it)));

  return (
    <div>
      <div className="flex flex-col mb-2">
        <br />
        <span className="text-heading3">{title}</span>
        <span className={`text-body5 text-red-500`}>
          * 상단에 저장하기 버튼을 눌러야 작업내역이 저장됩니다.
        </span>
        <br />
        <div className="flex gap-2 self-end">
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              size="xl"
              variant="secondary"
              onClick={() => add(p.html || "")}>
              {p.label}
            </Button>
          ))}
          <Button size="xl" onClick={() => add("")} variant="outline">
            <Plus className="!w-5 !h-5 mr-1" />
            추가
          </Button>
        </div>
      </div>
      <div className="space-y-2 pt-[1rem]">
        {value.map((tag, i) => (
          <Card key={i}>
            <CardContent className="p-3 grid grid-cols-12 gap-2">
              <div className="col-span-11">
                <Textarea
                  className="!text-body3-regular"
                  rows={3}
                  value={tag}
                  onChange={(e) => update(i, e.target.value)}
                />
              </div>
              <div className="col-span-1 flex items-start justify-end">
                <Button variant="ghost" size="icon" onClick={() => remove(i)}>
                  <Trash2 className="!w-8 !h-8 text-red-600" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {value.length === 0 && (
          <div className="text-gray-500">
            아직 태그가 없습니다. 우측의 프리셋 또는 추가 버튼을 눌러주세요.
          </div>
        )}
      </div>
    </div>
  );
}
