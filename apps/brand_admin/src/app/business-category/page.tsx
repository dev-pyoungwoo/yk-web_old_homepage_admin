import BusinessCategorySearch from "@/app/business-category/components/BusinessCategorySearch";
import Link from "next/link";
import InfoButton from "../../components/buttons/InfoButton";
import primary_plus from "../../../public/icon/circle-plus-primary.svg";
import TitleBox from "../../components/box/TitleBox";
import React from "react";

const BusinessCategoryPage = async () => {
  return (
    <>
      <TitleBox title={"업무분야"}>
        <Link href={"/business-category/new"}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>
      <BusinessCategorySearch />;
    </>
  );
};

export default BusinessCategoryPage;
