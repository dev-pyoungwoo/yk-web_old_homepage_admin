"use client";

import Link from "next/link";
import Image from "next/image";
import logo from "../../../public/yk_logo.png";
import { IconMinusVertical, IconUser } from "@tabler/icons-react";
import Button from "@/components/buttons/Button";
import * as React from "react";
// import { useEffect, useState } from "react";
import { clearAuthData, getUserData, UserData } from "@/util/authUtils";
import { useRouter } from "next/navigation";
// import { clearAuthData, getUserData } from "@/util/authUtils";
import { useEffect, useState } from "react";
import { PasswordChangeLink } from "@/components/link";

// const userData: UserData | null = getUserData();

const Header = () => {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(getUserData());
  const [userName, setUserName] = useState<string>();

  useEffect(() => {
    // const userData = getUserData();
    if (userData) {
      setUserName(userData.name || "관리자");
    }
  }, []);

  const handleLogout = () => {
    clearAuthData();
    setUserData(null);
    router.push("/auth/login");
  };

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  return (
    <>
      {userData?.email ? (
        <header className="fixed h-[var(--header-height)] z-50 w-screen top-0 left-0 flex items-center gap-2 justify-between  ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 bg-sidebar px-[20px] py-[8px]">
          <div className="flex items-center gap-2 w-full">
            <Link href="/" className="flex items-center gap-2 ">
              <Image src={logo} alt="YK Logo" className="w-[224px] h-[28px]" />
            </Link>
            {/*// TODO 추후 수정사항에 따라 사용*/}
            {/*<Separator orientation="vertical" className="mr-2 h-4" />*/}
            {/*<Breadcrumb />*/}
            <div className="hidden sm:flex gap-[20px] ml-auto items-center">
              <div className="ml-auto flex items-center gap-[4px]">
                {/*<NavUser />*/}
                <PasswordChangeLink />
                <IconUser size={24} className="text-gray-600" />
                <span className="text-body3-regular text-gray-600">
                  {userName}
                </span>
              </div>
              <IconMinusVertical
                size="24px"
                strokeWidth="1px"
                className="text-gray-300"
              />
              {""}
              <Button
                title={"로그아웃"}
                size=""
                className={
                  "border-[1px] border-gray-300 px-[10px] py-[5px] hover:bg-gray-200 rounded-[5px]"
                }
                textStyles={"text-body3-regular text-gray-600"}
                handleClick={() => {
                  clearAuthData();
                  handleLogout();
                }}
              />
            </div>
          </div>
        </header>
      ) : null}
    </>
  );
};

export default Header;
