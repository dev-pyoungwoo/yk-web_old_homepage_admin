"use client";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Issue } from "@/app/meta-scripts/type";

export function IssuesPanel({ issues }: { issues: Issue[] }) {
  return (
    <div className="grid grid-cols-12 gap-3">
      {issues.map((it, i) => (
        <Card
          key={i}
          className={`col-span-12 md:col-span-6 border ${it.level === "error" ? "border-red-300 bg-red-50" : it.level === "warn" ? "border-amber-300 bg-amber-50" : "border-slate-200"}`}>
          <CardContent className="p-3 flex items-center gap-[1rem]">
            {it.level === "error" ? (
              <AlertTriangle className="!w-8 !h-8 text-red-500" />
            ) : it.level === "warn" ? (
              <AlertTriangle className="!w-8 !h-8 text-amber-500" />
            ) : (
              <CheckCircle2 className="!w-8 !h-8 text-slate-500" />
            )}
            <span>{it.message}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
