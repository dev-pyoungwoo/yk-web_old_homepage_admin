"use client";

import Masonry from "react-masonry-css";

type MasonryGridProps = {
  children?: React.ReactNode;
};

const breakpointColumnsObj = {
  default: 2,
  768: 1,
};

const MasonryGrid = ({ children }: MasonryGridProps) => {
  return (
    <Masonry
      breakpointCols={breakpointColumnsObj}
      columnClassName="flex flex-col md:gap-[4rem] first:pr-[2rem] last:pl-[2rem]"
      className="flex">
      {children}
    </Masonry>
  );
};

export default MasonryGrid;
