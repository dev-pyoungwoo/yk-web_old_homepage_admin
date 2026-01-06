"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  clearAuthData,
  isAdmin,
  isAuthenticated,
  isTokenExpired,
} from "@/util/authUtils";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Skip auth check for login and register pages
    if (pathname === "/auth/login" || pathname === "/auth/register") {
      setIsChecking(false);
      return;
    }

    // if (isTokenExpired()) {
    //   clearAuthData();
    //   alert("로그인을 진행해주세요.");
    //   router.push("/auth/login");
    // } else {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      // Redirect to login page
      clearAuthData();
      alert("로그인을 진행해주세요.");
      router.push("/auth/login");
    } else {
      setIsChecking(false);

      if (!isAdmin()) {
        alert("허용된 권한이 아닙니다.");
        clearAuthData();
        router.push("/auth/login");
      }

      /* 토큰 시간 reset (연장) */
      // resetTokenExpiryOneHour();
    }
    // }
  }, [pathname, router]);

  // Show nothing while checking authentication
  if (
    isChecking &&
    pathname !== "/auth/login" &&
    pathname !== "/auth/register"
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg">인증 확인 중...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
