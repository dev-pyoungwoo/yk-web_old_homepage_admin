// src/components/error-screens/ErrorLayout.tsx
"use client";

import { useRouter } from "next/navigation";
import React from "react";

type Action = {
  label: string;
  onClick: () => void;
};

export default function ErrorLayout({
  title,
  description,
  actions = [],
}: {
  title: string;
  description?: string;
  actions?: Action[];
}) {
  const header = document.querySelectorAll<HTMLElement>("header");

  if (header.length > 0) {
    header.forEach((h) => {
      h.style.display = "none";
    });
  }
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-100 z-50">
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && (
        <p className="mt-2 text-gray-600 text-center max-w-md">{description}</p>
      )}
      <div className="mt-6 flex gap-3">
        {actions.map((a, i) => (
          <button
            key={i}
            onClick={a.onClick}
            className="rounded-xl px-4 py-2 shadow bg-white hover:bg-gray-50">
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
