"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export const PasswordChangeLink = () => {
  const pathname = usePathname();
  return <Link href={`${pathname}?modal=password-change`}>비밀번호 변경</Link>;
};
