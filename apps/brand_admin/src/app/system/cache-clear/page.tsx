"use client";

import { useState } from "react";
import TitleBox from "@/components/box/TitleBox";
import Select from "@/components/inputs/Select";
import { Input } from "@/components/ui/input";
import IPLinkButton from "./_component/IPLinkButton";
import Link from "next/link";

type Mode = "dev" | "stage" | "prod";
type Type = "green" | "blue";

const basePorts: Record<Type, number> = {
  blue: 4101,
  green: 5101,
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

const PATH_OPTIONS = [
  { id: "init", text: "initialize" },
  { id: "blog", text: "blog" },
  { id: "_custom", text: "직접입력..." },
];

const ResetServicePage = () => {
  const [mode, setMode] = useState<Mode>("dev");
  const [type, setType] = useState<Type>("green");
  const [pathSelect, setPathSelect] = useState<string>("blog");
  const [customPath, setCustomPath] = useState<string>("");
  const [count, setCount] = useState<number>(2);
  const [generatedUrl, setGeneratedUrl] = useState<string>("");
  const [isUsed, setIsUsed] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsUsed(false);

    let path = pathSelect;
    if (pathSelect === "_custom") {
      path = customPath.trim();
      if (!path) {
        setError("경로를 직접 입력해주세요.");
        return;
      }
    }

    if (!count || count < 1) {
      setError("count는 1 이상의 숫자여야 합니다.");
      return;
    }

    const baseUrl = URL_CONFIG[mode].url;
    const url = `${baseUrl}/api/reset/service?mode=${encodeURIComponent(
      mode
    )}&type=${encodeURIComponent(type)}&path=${encodeURIComponent(
      path
    )}&count=${encodeURIComponent(count)}`;

    try {
      await navigator.clipboard.writeText(url);
      setGeneratedUrl(url);
    } catch {
      setGeneratedUrl(url);
    }
  };

  const handleApiRequest = () => {
    if (!isUsed) {
      window.open(generatedUrl, "_blank", "noopener,noreferrer");
      setIsUsed(true);
    }
  };

  const resetForm = () => {
    setMode("dev");
    setType("green");
    setPathSelect("blog");
    setCustomPath("");
    setCount(2);
    setGeneratedUrl("");
    setIsUsed(false);
    setError("");
  };

  return (
    <>
      <TitleBox title="Reset Service API">
        <div className="text-sm text-gray-600 flex flex-col gap-2">
          <span>서비스 API를 리셋하는 요청을 생성합니다</span>
          <Link
            href="./cache-clear/crime"
            className="block w-full max-w-xs mx-auto mb-2 text-center bg-green-200 text-green-900 text-xl font-bold rounded-lg py-3 px-2 hover:bg-green-300 transition-all border-2 border-green-400 shadow">
            형사 캐시 초기화 페이지
          </Link>
        </div>
      </TitleBox>

      <div>
        <div className="max-w-2xl mx-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mode Selection */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-base">
                1. Mode
              </label>
              <div className="flex flex-wrap gap-3">
                {(["dev", "stage", "prod"] as Mode[]).map((m) => (
                  <label
                    key={m}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-all ${
                      mode === m
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}>
                    <input
                      type="radio"
                      name="mode"
                      value={m}
                      checked={mode === m}
                      onChange={(e) => setMode(e.target.value as Mode)}
                      className="accent-green-500"
                    />
                    <span className="font-medium">{m}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Type Selection */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-base">
                2. Type
              </label>
              <div className="flex flex-wrap gap-3">
                {(["green", "blue"] as Type[]).map((t) => (
                  <label
                    key={t}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-all ${
                      type === t
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}>
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      checked={type === t}
                      onChange={(e) => setType(e.target.value as Type)}
                      className="accent-green-500"
                    />
                    <span className="font-medium">{t}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Path Selection */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-base">
                3. Path
              </label>
              <div className="flex flex-col gap-2">
                <Select
                  value={pathSelect}
                  onChange={(e) => setPathSelect(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
                  items={PATH_OPTIONS}></Select>
                {pathSelect === "_custom" && (
                  <Input
                    type="text"
                    value={customPath}
                    onChange={(e) => setCustomPath(e.target.value)}
                    placeholder="경로 직접입력"
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
                    autoFocus
                  />
                )}
                <p className="text-sm text-gray-500 mt-1">
                  기타 경로는 &apos;직접입력...&apos;을 선택 후 입력
                </p>
              </div>
            </div>

            {/* Count Input */}
            <div className="form-group">
              <label className="block text-gray-700 font-semibold mb-3 text-base">
                4. Count
              </label>
              <Input
                type="number"
                min="1"
                max="5"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                className="w-32 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold rounded-lg hover:from-green-600 hover:to-teal-600 transition-all shadow-md hover:shadow-lg">
              URL 생성하기
            </button>
          </form>

          {/* Generated URL Section */}
          {generatedUrl && (
            <>
              <div className="mt-6 p-6 bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200 rounded-lg text-2xl">
                <h3 className="font-bold text-green-800 mb-4">
                  ✅ 완성된 IP 요청 URL
                </h3>
                {Array.from({ length: count }).map((_, index) => (
                  <IPLinkButton
                    key={index}
                    domain={
                      "http://" +
                      URL_CONFIG[mode].ip +
                      ":" +
                      (URL_CONFIG[mode].port[type] + index)
                    }
                    path={
                      "/api/reset/" +
                      (pathSelect === "_custom" ? customPath : pathSelect)
                    }
                  />
                ))}
              </div>

              <div className="mt-6 p-6 bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200 rounded-lg">
                <h3 className="font-bold text-green-800 mb-4 text-lg">
                  ✅ 완성된 요청 URL
                </h3>

                {!isUsed ? (
                  <button
                    onClick={handleApiRequest}
                    className="w-full py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg hover:from-green-700 hover:to-teal-700 transition-all shadow-md hover:shadow-lg mb-4">
                    API 요청하기 (새 탭)
                  </button>
                ) : (
                  <div className="mb-4 p-4 bg-gray-100 border-2 border-gray-300 rounded-lg text-center">
                    <p className="text-gray-600 font-medium">
                      요청하셨습니다. 더 이상 재요청할 수 없습니다.
                    </p>
                  </div>
                )}

                <div className="bg-white p-4 rounded-lg border-2 border-green-300 mb-3">
                  <code className="text-sm text-green-700 break-all select-all">
                    {generatedUrl}
                  </code>
                </div>

                <p className="text-xs text-gray-500 mb-4">
                  ※ API 요청 버튼은 1회만 사용할 수 있습니다
                </p>

                <button
                  onClick={resetForm}
                  className="w-full py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-all border-2 border-gray-300">
                  새로운 요청 만들기
                </button>
              </div>
            </>
          )}

          {/* Info Section */}
          <div className="mt-6 p-5 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
              <span>💡</span>
              <span>사용 안내</span>
            </h4>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>
                • <strong>Mode:</strong> 실행 환경을 선택합니다 (dev/stage/prod)
              </li>
              <li>
                • <strong>Type:</strong> 배포 타입을 선택합니다 (green/blue)
              </li>
              <li>
                • <strong>Path:</strong> API 경로를 선택하거나 직접 입력합니다
              </li>
              <li>
                • <strong>Count:</strong> 요청 횟수를 설정합니다 (1-5)
              </li>
              <li className="pt-2 border-t border-blue-200 mt-2">
                • URL 생성 후 자동으로 클립보드에 복사됩니다
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default ResetServicePage;
