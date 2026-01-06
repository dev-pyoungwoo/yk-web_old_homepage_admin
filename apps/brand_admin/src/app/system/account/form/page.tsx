"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const AccountFormPage = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace("/system/account");
  }, []);

  return null;
};

export default AccountFormPage;
