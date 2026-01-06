import { ChevronDown, LucideIcon } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { getMenuMap } from "@/app/components/sidebar/AppSidebar";
import menu from "../../../../public/icon/menu.svg";
import { ReactNode, useEffect, useState } from "react";
import { CollapsibleProps } from "@radix-ui/react-collapsible";

export interface MenuItem {
  id: number;
  name: string;
  urlSlug?: string;
  orderNumber: number;
  parentId?: number;
  icon?: LucideIcon; // 또는 icon?: any;
  children?: MenuItem[];
}

export function NavMain({ items }: { items: MenuItem[] }) {
  const pathname = usePathname().split("/").slice(0, 2).join("/");
  const menuMap = getMenuMap();
  const currentMenu = menuMap[pathname];
  const { open, toggleSidebar } = useSidebar();
  const [isHovered, setIsHovered] = useState(!open);
  const [openedToggleIndex, setOpenedToggleIndex] = useState(() => {
    const index =
      items.findIndex((item) =>
        item.children?.find((child) => child.urlSlug === pathname)
      ) || undefined;
    return index;
  });

  useEffect(() => {
    const index =
      items.findIndex((item) =>
        item.children?.find((child) => child.urlSlug === pathname)
      ) || 0;
    setOpenedToggleIndex(index);
  }, [pathname, items]);

  const handleMouseEnter = () => {
    if (!open && isHovered) {
      toggleSidebar();
    }
  };

  const handleMouseLeave = () => {
    if (open && isHovered) {
      toggleSidebar();
    }
  };

  const handleSidebarTrigger = () => {
    setIsHovered(open);
    toggleSidebar();
  };

  return (
    <SidebarGroup className="p-0">
      <SidebarMenu className="mt-[1rem]">
        <div
          className={`flex items-center w-full h-[4.8rem] 
            ${!open ? "ml-[0.5rem] justify-center content-center" : "justify-between pl-[2rem] pr-[1.5rem]"}
          `}>
          {open && (
            <span className="md:text-body5-semi text-gray-300 shrink-0">
              {"법무법인 YK 관리자"}
            </span>
          )}
          <SidebarTrigger
            data-state={!open ? "collapsed" : undefined}
            className={`transition-transform duration-0 bg-white-80 flex justify-center items-center w-[4.8rem] h-[4.8rem] rounded-[0.5rem]
              ${!open ? "rotate-180" : ""}
            `}
            icon={menu}
            handleClick={handleSidebarTrigger}
          />
        </div>
        <div
          className="gap-[1rem]"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}>
          {items.map((item, index) => (
            <CollapsibleItem
              key={`${index}-${openedToggleIndex}`}
              open={open && index === openedToggleIndex}
              pathname={pathname}
              sidebarOpen={open}
              trigger={
                <SidebarMenuButton
                  className={`
                          hover:bg-Gray_f4 hover:text-primary-500 h-[4.4rem] [&]:text-body4-regular gap-[1rem]
                          px-[2rem] py-[1rem] active:bg-Gray_f4 active:text-primary-500 data-[state=open]:hover:bg-Gray_f4 data-[state=open]:hover:text-primary-500
                          [&>svg:nth-child(1)]:size-[2.4rem] [&>svg:nth-child(3)]:size-[2rem]
                          group-data-[collapsible=icon]:!size-[4.4rem] group-data-[collapsible=icon]:pl-[2rem] pr-[1.5rem] group-data-[collapsible=icon]:py-[1rem]
                        `}
                  isActive={
                    currentMenu && currentMenu.parentTitle === item.name
                  }
                  tooltip={item.name}>
                  {item.icon && <item.icon size={24} />}
                  <span className="shrink-0">{item.name}</span>
                  <ChevronDown className="ml-auto group-data-[state=open]/collapsible:rotate-180 w-[2rem] h-[2rem]" />
                </SidebarMenuButton>
              }>
              <SidebarMenuSub className="px-0 mx-0">
                {item.children?.map((subItem) => (
                  <SidebarMenuSubItem key={subItem.name}>
                    <SidebarMenuSubButton
                      asChild
                      className="py-[0.5rem] pl-[4rem] pr-[2rem] w-full h-[3rem] hover:bg-transparent hover:text-gray-800 [&>svg]:size-[2.4rem] active:bg-transparent active:text-gray-950 data-[active=true]:text-gray-800 [&]:text-body5-regular">
                      <Link
                        href={subItem?.urlSlug || "#"}
                        className={`relative group p-2 hover:bg-transparent flex items-center rounded-none
                                          ${pathname === subItem.urlSlug ? "text-gray-800 font-bold" : "text-gray-400"}`}>
                        <div
                          className={`absolute left-0 top-0 h-full w-[2px] bg-primary-500 transition-all duration-300 ease-in-out
                                  ${pathname === subItem.urlSlug ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0"}`}></div>
                        <span className="shrink-0">{subItem.name}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleItem>
          ))}
        </div>
      </SidebarMenu>
    </SidebarGroup>
  );
}

interface CollapsibleItemProps extends CollapsibleProps {
  trigger: ReactNode;
  children: ReactNode;
  open: boolean;
  pathname: string;
  sidebarOpen?: boolean;
}

const CollapsibleItem = ({
  trigger,
  children,
  open: openFromProps,
  pathname,
  sidebarOpen,
  ...restProps
}: CollapsibleItemProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(openFromProps);

  useEffect(() => {
    setIsOpen(openFromProps);
  }, [openFromProps, pathname]);

  return (
    <Collapsible
      asChild
      className="group/collapsible"
      {...restProps}
      open={isOpen}
      onOpenChange={setIsOpen}>
      <SidebarMenuItem className="">
        <CollapsibleTrigger asChild>{trigger}</CollapsibleTrigger>
        <CollapsibleContent
          className={`py-[0.5rem] bg-white-60 mx-[2rem] rounded-[1rem] px-0 ${!sidebarOpen ? "hidden" : ""}`}>
          {children}
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
};
