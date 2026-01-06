"use client";

import { useState } from "react";
import TitleBox from "@/components/box/TitleBox";
import IPLinkButton from "../_component/IPLinkButton";

// 유효한 태그 목록
const VALID_TAGS = [
  "board",
  "case",
  "review",
  "notice",
  "qa",
  "press",
  "blog",
  "lawyer",
  "member",
  "business",
  "center",
  "office",
  "branch",
  "common",
  "menu",
  "search",
  "counsel",
  "all",
] as const;
type ApiTag = (typeof VALID_TAGS)[number];

type Mode = "dev" | "stage" | "prod";
type Type = "green" | "blue";

const basePorts: Record<Type, number> = {
  blue: 6101,
  green: 7101,
} as const;

const URL_CONFIG: Record<
  Mode,
  { url: string; ip: string; port: Record<Type, number> }
> = {
  dev: {
    url: "https://dev.yklawfirm.co.kr",
    ip: "3.38.49.168",
    port: basePorts,
  },
  stage: {
    url: "https://stage.yklawfirm.co.kr",
    ip: "43.200.145.57",
    port: basePorts,
  },
  prod: {
    url: "https://www.yklawfirm.co.kr",
    ip: "13.209.25.13",
    port: basePorts,
  },
};

// MultiSelect 컴포넌트(간단하게 구현)
function MultiSelect({
  values,
  onChange,
  options,
  className,
  disabled,
}: {
  values: string[];
  onChange: (newValues: string[]) => void;
  options: { value: string; label: string }[];
  className?: string;
  disabled?: boolean;
}) {
  return (
    <select
      multiple
      value={values}
      onChange={(e) => {
        const selected = Array.from(e.target.selectedOptions).map(
          (opt) => opt.value
        );
        onChange(selected);
      }}
      className={`${className} bg-white dark:bg-white text-lg`}
      disabled={disabled}
      size={Math.min(options.length, 10)}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

const TAG_OPTIONS = VALID_TAGS.map((tag) => ({
  value: tag,
  label: tag === "all" ? "all (전체)" : tag,
}));

const ResetServicePage = () => {
  const [mode, setMode] = useState<Mode>("dev");
  const [type, setType] = useState<Type>("green");
  const [selectedTags, setSelectedTags] = useState<ApiTag[]>([]);
  const [count, setCount] = useState<number>(1);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState<string>("");

  // tag query string 만들기
  const getTagQuery = () => {
    if (
      selectedTags.includes("all") ||
      selectedTags.length === VALID_TAGS.length
    ) {
      return "all";
    }
    return selectedTags.join(",");
  };

  // Disabled 여부: 'all'을 선택하면 다른 선택 불가
  // 사용하지 않으므로 주석 또는 삭제

  // selectbox 옵션 제어: all 선택시 all만 선택되게
  const handleSelectedTagsChange = (values: string[]) => {
    if (values.includes("all")) {
      setSelectedTags(["all"]);
    } else {
      setSelectedTags(
        values.filter((v) => VALID_TAGS.includes(v as ApiTag)) as ApiTag[]
      );
    }
  };

  return (
    <>
      <TitleBox title="Reset Service API">
        <div className="text-lg text-gray-600">
          <span>
            여러 태그를 통합하여 <code>/api/reset?tag=board,case,review</code>{" "}
            형태로 요청 가능합니다.
            <br />
            <b>모든 태그</b>: <code>all</code> 선택 시{" "}
            <code>/api/reset?tag=all</code>로 요청됩니다.
          </span>
        </div>
      </TitleBox>

      <div>
        <div className="max-w-4xl mx-auto ">
          {/* Form */}
          <div className="space-y-6">
            {/* Mode Selection */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-xl">
                1. Mode
              </label>
              <div className="flex flex-wrap gap-3">
                {(["dev", "stage", "prod"] as Mode[]).map((m) => (
                  <label
                    key={m}
                    className={`flex items-center gap-2 px-5 py-3 rounded-lg border-2 cursor-pointer transition-all text-lg ${
                      mode === m
                        ? "border-green-500 bg-green-50 text-green-700 dark:bg-green-50"
                        : "border-gray-200 bg-white hover:border-gray-300 dark:bg-white"
                    }`}>
                    <input
                      type="radio"
                      name="mode"
                      value={m}
                      checked={mode === m}
                      onChange={(e) => setMode(e.target.value as Mode)}
                      className="accent-green-500"
                    />
                    <span className="font-medium text-lg">{m}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Type Selection */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-xl">
                2. Type
              </label>
              <div className="flex flex-wrap gap-3">
                {(["green", "blue"] as Type[]).map((t) => (
                  <label
                    key={t}
                    className={`flex items-center gap-2 px-5 py-3 rounded-lg border-2 cursor-pointer transition-all text-lg ${
                      type === t
                        ? "border-green-500 bg-green-50 text-green-700 dark:bg-green-50"
                        : "border-gray-200 bg-white hover:border-gray-300 dark:bg-white"
                    }`}>
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      checked={type === t}
                      onChange={(e) => setType(e.target.value as Type)}
                      className="accent-green-500"
                    />
                    <span className="font-medium text-lg">{t}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Tag/Path Selection */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-xl">
                3. Reset 태그 (복수 선택 가능)
              </label>
              <MultiSelect
                values={selectedTags}
                onChange={handleSelectedTagsChange}
                options={TAG_OPTIONS}
                className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors w-full"
                disabled={false}
              />
              <div className="text-base text-gray-500 mt-2">
                여러 태그 선택시 콤마로 묶어 API 요청 (예: board,case,review),
                <br />
                <b>all</b> 선택 시 단일 <code>all</code>로 요청합니다.
              </div>
            </div>

            {/* Count Input */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-xl">
                4. Count
              </label>
              <input
                type="number"
                min="2"
                max="5"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                className="w-32 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors text-lg bg-white dark:bg-white"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg dark:bg-red-50">
                <p className="text-red-700 text-lg">{error}</p>
              </div>
            )}
          </div>

          {/* Only show generated IPLinkButton if form is valid */}
          <div className="mt-6 p-6 bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200 rounded-lg dark:from-green-50 dark:to-teal-50">
            <h3 className="font-bold text-green-800 mb-4 text-xl">
              ✅ 완성된 IP 요청 URL
            </h3>
            {selectedTags.length > 0 &&
              count > 0 &&
              !error &&
              Array.from({ length: count }).map((_, index) => (
                <IPLinkButton
                  key={index}
                  domain={
                    "http://" +
                    URL_CONFIG[mode].ip +
                    ":" +
                    (URL_CONFIG[mode].port[type] + index)
                  }
                  path={`/api/reset?tag=${getTagQuery()}`}
                />
              ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default ResetServicePage;
