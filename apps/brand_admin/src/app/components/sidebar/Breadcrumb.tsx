"use client";

import {
  Breadcrumb as ShadCnBreadcrumbs,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { usePathname } from "next/navigation";
import { getMenuMap } from "@/app/components/sidebar/AppSidebar";

const Breadcrumb = () => {
  const pathname = usePathname();
  const menuMap = getMenuMap();
  const currentMenu = menuMap[pathname];

  if (!currentMenu) {
    return (
      <ShadCnBreadcrumbs>
        <BreadcrumbList>
          <span className="flex items-center gap-2.5">
            <BreadcrumbItem>
              <BreadcrumbLink href="/public">대시보드</BreadcrumbLink>
            </BreadcrumbItem>
          </span>
        </BreadcrumbList>
      </ShadCnBreadcrumbs>
    );
  }

  const breadcrumbItems = [
    { title: currentMenu.parentTitle, url: currentMenu.parentUrl },
    { title: currentMenu.title, url: pathname },
  ];

  return (
    <ShadCnBreadcrumbs>
      <BreadcrumbList>
        {breadcrumbItems.map((item, index) => (
          <span key={index} className="flex items-center gap-2.5">
            <BreadcrumbItem>
              <BreadcrumbLink href={item.url}>{item.title}</BreadcrumbLink>
            </BreadcrumbItem>
            {index < breadcrumbItems.length - 1 && <BreadcrumbSeparator />}
          </span>
        ))}
      </BreadcrumbList>
    </ShadCnBreadcrumbs>
  );
};

export default Breadcrumb;
