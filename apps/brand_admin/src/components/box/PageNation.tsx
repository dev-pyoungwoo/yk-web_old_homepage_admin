"use client";

import React, { useEffect, useState } from "react";
import Button from "@/components/buttons/Button";
import PrevGroupBtnSvg from "../../../public/icon/pagenation-prev-group.svg";
import PrevBtnSvg from "../../../public/icon/pagenation-prev.svg";
import NextGroupBtnSvg from "../../../public/icon/pagenation-next-group.svg";
import NextBtnSvg from "../../../public/icon/pagenation-next.svg";
import Image from "next/image";

interface PageNationProps {
  totalCount: number;
  limit: number;
  currentPage: number;
  totalCurrentPage: number;
  onPageChange: (pageNumber: number) => void;
  children: React.ReactNode;
}

// const DynamicButtons = (
//   currentPage: number,
//   startPage: number,
//   endPage: number,
//   isPending: boolean,
//   onPageChange: (pageNumber: number) => void
// ) => {
//   return new Array<number>(endPage - startPage)
//     .fill(startPage)
//     .map((startPageNumber, i) => (
//       <Button
//         key={startPageNumber + i + 1}
//         className={`${currentPage === startPageNumber + i + 1 ? "border border-primary" : ""}`}
//         title={(startPageNumber + i + 1).toString()}
//         isDisabled={isPending}
//         handleClick={() => onPageChange(startPageNumber + i + 1)}
//       />
//     ));
// };
const PageNation = ({
  totalCount,
  limit,
  currentPage,
  totalCurrentPage,
  onPageChange,
  children,
}: PageNationProps) => {
  const totalPages = Math.ceil(totalCount / limit);
  // const limitPages = Math.ceil(totalPages / totalCurrentPage);
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(totalCurrentPage);

  useEffect(() => {
    setStartPage(
      Math.floor((currentPage - 1) / totalCurrentPage) * totalCurrentPage + 1
    );
    setEndPage(Math.min(startPage + totalCurrentPage - 1, totalPages));
  }, [startPage, endPage, limit, currentPage, totalCurrentPage, totalPages]);

  // 이전 그룹 페이지로 이동 TODO 그룹 이동으로 끝에 도달았으면 해당 페이지로 이동
  const onPrevGroupPage = () => {
    setStartPage(
      Math.floor(startPage - 1) < 1
        ? 1
        : Math.floor((startPage - 1 - 1) / totalCurrentPage) *
            totalCurrentPage +
            1
    );
    setEndPage(Math.min(startPage + totalCurrentPage - 1, totalPages));
    onPageChange(1 > startPage - 1 ? 1 : startPage - 1);
  };

  // 이전 페이지로 이동
  const onPrevPage = () => {
    if (currentPage == startPage) {
      setStartPage(
        Math.floor(startPage - 1) < 1
          ? 1
          : Math.floor((startPage - 1 - 1) / totalCurrentPage) *
              totalCurrentPage +
              1
      );
      setEndPage(Math.min(startPage + totalCurrentPage - 1, totalPages));
      onPageChange(1 > startPage - 1 ? 1 : startPage - 1);
    } else {
      onPageChange(currentPage - 1);
    }
  };

  // 다음 그룹 페이지로 이동
  const onNextGroupPage = () => {
    setStartPage(
      Math.floor((endPage + 1 - 1) / totalCurrentPage) * totalCurrentPage + 1
    );
    setEndPage(Math.min(startPage + totalCurrentPage - 1, totalPages));
    onPageChange(totalPages > endPage + 1 ? endPage + 1 : totalPages);
  };

  // 다음 페이지로 이동
  const onNextPage = () => {
    if (currentPage == endPage) {
      setStartPage(
        Math.floor((endPage + 1 - 1) / totalCurrentPage) * totalCurrentPage + 1
      );
      setEndPage(Math.min(startPage + totalCurrentPage - 1, totalPages));
      onPageChange(totalPages > endPage + 1 ? endPage + 1 : totalPages);
    } else {
      onPageChange(currentPage + 1);
    }
  };

  // 페이징 버튼 생성 함수
  const renderPageButtons = () => {
    const buttons = [];
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <Button
          key={i}
          className={`${currentPage === i ? "border border-primary" : "border-none"}`}
          title={i.toString()}
          isDisabled={false}
          handleClick={() => onPageChange(i)}
        />
      );
    }
    return buttons;
  };

  return (
    <div>
      {children}
      <div className={"flex justify-center gap-[0.5rem]"}>
        <button onClick={onPrevGroupPage}>
          <Image
            src={PrevGroupBtnSvg}
            alt={"PrevGroupBtnSvg"}
            className={"w-[3.3rem] h-[3.2rem]"}
          />
        </button>
        <button onClick={onPrevPage}>
          <Image
            src={PrevBtnSvg}
            alt={"PrevBtnSvg"}
            className={"w-[3.3rem] h-[3.2rem]"}
          />
        </button>
        {/*<IconButton*/}
        {/*  className={"border-none w-[3.3rem] h-[3.2rem]"}*/}
        {/*  icon={PrevGroupBtnSvg}*/}
        {/*  // disabled={isPending}*/}
        {/*  onClick={onPrevGroupPage}*/}
        {/*/>*/}
        {/*<IconButton*/}
        {/*  className={"border-none w-[3.3rem] h-[3.2rem]"}*/}
        {/*  icon={PrevBtnSvg}*/}
        {/*  // disabled={isPending}*/}
        {/*  onClick={onPrevPage}*/}
        {/*/>*/}
        {renderPageButtons()}
        {/*<IconButton*/}
        {/*  className={"border-none w-[3.3rem] h-[3.2rem]"}*/}
        {/*  icon={NextBtnSvg}*/}
        {/*  // disabled={isPending}*/}
        {/*  onClick={onNextPage}*/}
        {/*/>*/}
        {/*<IconButton*/}
        {/*  className={"border-none w-[3.3rem] h-[3.2rem]"}*/}
        {/*  icon={NextGroupBtnSvg}*/}
        {/*  // disabled={isPending}*/}
        {/*  onClick={onNextGroupPage}*/}
        {/*/>*/}
        <button onClick={onNextPage}>
          <Image
            src={NextBtnSvg}
            alt={"NextBtnSvg"}
            className={"w-[3.3rem] h-[3.2rem]"}
          />
        </button>
        <button onClick={onNextGroupPage}>
          <Image
            src={NextGroupBtnSvg}
            alt={"NextGroupBtnSvg"}
            className={"w-[3.3rem] h-[3.2rem]"}
          />
        </button>
      </div>
    </div>
  );
};

export default PageNation;
