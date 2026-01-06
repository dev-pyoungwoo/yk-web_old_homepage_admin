"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/app/components/sidebar/AppSidebar";
import * as React from "react";
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  clearAuthData,
  isAuthenticated,
  resetTokenExpiryOneHour,
} from "@/util/authUtils";
import { usePathname, useRouter } from "next/navigation";

const Navigation = ({ children }: { children: ReactNode }) => {
  const mainRef = useRef<HTMLElement | null>(null);
  const lastScrollY = useRef(0);
  const directionRef = useRef("positive"); // positive | negative
  const pinnedScrollRef = useRef(0);
  const pathname = usePathname();
  const [isReady, setIsReady] = useState(false);

  // 스크롤 이벤트 핸들러
  const handleScroll = () => {
    if (!mainRef.current) return;

    const currentScrollY = mainRef.current.scrollTop;
    const header = document.querySelector("header");
    const container = document.querySelector("#container") as HTMLDivElement;

    if (!header) return;

    const currentDirection =
      lastScrollY.current < currentScrollY ? "positive" : "negative";

    if (currentDirection !== directionRef.current) {
      pinnedScrollRef.current = currentScrollY;
      directionRef.current = currentDirection;
    }

    const updateHeaderStyle = (
      visibility: "visible" | "hidden",
      opacity: string,
      pointerEvents: "auto" | "none",
      headerHeight: string | null
    ) => {
      container.style.setProperty("--header-height", headerHeight ?? "");
      header.style.visibility = visibility;
      header.style.opacity = opacity;
      header.style.pointerEvents = pointerEvents;
    };

    if (currentScrollY === 0) {
      // 스크롤 최상단
      updateHeaderStyle("visible", "1", "auto", null);
    } else if (Math.abs(pinnedScrollRef.current - currentScrollY) > 200) {
      // 스크롤 이동 거리 임계값 초과
      if (currentDirection === "positive") {
        updateHeaderStyle("hidden", "0", "none", "0px");
      } else {
        updateHeaderStyle("visible", "1", "auto", null);
      }
    }

    lastScrollY.current = currentScrollY;
  };

  useEffect(() => {
    const mainElement = mainRef.current; // main 요소 가져오기
    if (!mainElement) return;

    mainElement.addEventListener("scroll", handleScroll); // main 요소에서 스크롤 이벤트 감지

    return () => {
      mainElement.removeEventListener("scroll", handleScroll); // 컴포넌트 언마운트 시 제거
    };
  }, []);
  const isLogin = isAuthenticated();

  // const router = useRouter();

  // useEffect(() => {
  //   if (!isLogin) {
  //     alert("로그인을 진행해주세요.");
  //     router.push("/auth/login");
  //   }
  //
  //   /* 토큰 시간 reset (연장) */
  //   // resetTokenExpiryOneHour();
  // }, [pathname]);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null; // SSR 단계에서는 아무것도 렌더링하지 않음

  return isLogin ? (
    <div
      id="container"
      className="fixed top-[var(--header-height)] left-0 h-[calc(100vh-var(--header-height))] w-screen">
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="bg-Gray_f4 h-[calc(100vh-var(--header-height))]">
          <main
            ref={mainRef}
            className={`absolute top-0 left-0 w-full h-full overflow-y-auto custom-scrollbar
            rounded-tl-[30px] flex flex-col gap-[5rem] p-[5rem] bg-white
           `}>
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  ) : (
    <main ref={mainRef}>{children}</main>
  );
};

export default Navigation;
