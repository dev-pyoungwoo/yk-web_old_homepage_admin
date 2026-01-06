"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import * as React from "react";
import CountUp from "react-countup";
import Link from "next/link";

export type CountItemProps = {
  title: string;
  total: number;
  link?: string;
};

const CountItem = ({ title, total, link }: CountItemProps) => {
  return (
    <Card className="content-center">
      <CardContent className="flex flex-col md:p-[2rem] md:gap-[1rem]">
        <div className="flex items-center justify-center gap-[1rem] h-full">
          {link ? (
            <Link href={link} className={"flex items-center gap-[1rem]"}>
              <h3 className="text-gray-600 md:text-body3-semi">{title}</h3>
              <ChevronRight size={"1.5rem"} className="text-gray-500" />
            </Link>
          ) : (
            <h3 className="text-gray-600 md:text-body3-semi">{title}</h3>
          )}
        </div>
        <p
          className={`text-heading2 text-gray-800
                ${link ? "text-primary-500" : ""}`}>
          <CountUp start={0} end={total} duration={1} separator="," />
        </p>
      </CardContent>
    </Card>
  );
};

export default CountItem;
