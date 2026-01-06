"use client";

import { useSearchParams } from "next/navigation";
import PasswordChangeModal from "@/app/@modal/password-change/page";

export default function ModalSlot() {
  const params = useSearchParams();
  const modal = params.get("modal");

  if (modal === "password-change") return <PasswordChangeModal />;
  return null;
}
