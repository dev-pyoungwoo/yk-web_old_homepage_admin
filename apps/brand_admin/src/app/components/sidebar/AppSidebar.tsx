import * as React from "react";
import { useEffect, useState } from "react";
import {
  BellRing,
  Blocks,
  ChartNoAxesCombined,
  Construction,
  Fingerprint,
  Hammer,
  Scale,
  ShieldCheck,
  SquareTerminal,
  UserRoundCog,
} from "lucide-react";

import { NavMain } from "@/app/components/sidebar/NavMain";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import Button from "@/components/buttons/Button";
import right from "../../../../public/icon/chevron-right.svg";
import FamilySiteModal from "@/app/components/main/FamilySiteModal";
import { getUserData, isAuthenticated, UserData } from "@/util/authUtils";
import AuthMenuApi, {
  AuthMenuResultType,
} from "@/app/api/service/admin/authMenu";
import { ArrayUtils } from "@/lib/arrayUtils";
import { router } from "next/client";

export const adminMenuData = [
  {
    parentId: null,
    children: [
      {
        parentId: 1,
        children: [],
        id: 11,
        name: "팝업 관리",
        urlSlug: "/popup",
        orderNumber: 1,
      },
      {
        parentId: 1,
        children: [],
        id: 12,
        name: "배너 관리",
        urlSlug: "/banner",
        orderNumber: 2,
      },
      {
        parentId: 1,
        children: [],
        id: 13,
        name: "기본 관리",
        urlSlug: "/info",
        orderNumber: 3,
      },
      {
        parentId: 1,
        children: [],
        id: 14,
        name: "사무소 관리",
        urlSlug: "/branch",
        orderNumber: 4,
      },
      {
        parentId: 1,
        children: [],
        id: 15,
        name: "센터 관리",
        urlSlug: "/center",
        orderNumber: 5,
      },
      {
        parentId: 1,
        children: [],
        id: 16,
        name: "메뉴 관리",
        urlSlug: "/menu",
        orderNumber: 6,
      },
    ],
    id: 1,
    icon: Hammer,
    name: "사이트 관리",
    urlSlug: "/site",
    orderNumber: 1,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 2,
        children: [],
        id: 17,
        name: "구성원 리스트",
        urlSlug: "/lawyer",
        orderNumber: 1,
      },
      {
        parentId: 2,
        children: [],
        id: 18,
        name: "구성원 순서",
        urlSlug: "/lawyer/order",
        orderNumber: 2,
      },
      {
        parentId: 2,
        children: [],
        id: 19,
        name: "약력 뱃지",
        urlSlug: "/badge",
        orderNumber: 3,
      },
    ],
    id: 2,
    icon: Scale,
    name: "구성원 관리",
    urlSlug: "/lawyer",
    orderNumber: 2,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 3,
        children: [],
        id: 20,
        name: "업무분야 리스트",
        urlSlug: "/category",
        orderNumber: 1,
      },
      {
        parentId: 3,
        children: [],
        id: 21,
        name: "업무분야 순서",
        urlSlug: "/categoryOrder",
        orderNumber: 2,
      },
    ],
    id: 3,
    icon: ShieldCheck,
    name: "업무분야 관리",
    urlSlug: "/category",
    orderNumber: 3,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 4,
        children: [],
        id: 22,
        name: "업무사례",
        urlSlug: "/businessCase",
        orderNumber: 1,
      },
      {
        parentId: 4,
        children: [],
        id: 23,
        name: "의뢰인 후기",
        urlSlug: "/clientReviews",
        orderNumber: 2,
      },
      {
        parentId: 4,
        children: [],
        id: 24,
        name: "플레이스 리뷰",
        urlSlug: "/placeReviews",
        orderNumber: 3,
      },
      {
        parentId: 4,
        children: [],
        id: 25,
        name: "Q&A 라운지",
        urlSlug: "/qnaCommunity",
        orderNumber: 4,
      },
      {
        parentId: 4,
        children: [],
        id: 26,
        name: "소식 및 자료",
        urlSlug: "/news",
        orderNumber: 5,
      },
      {
        parentId: 4,
        children: [],
        id: 27,
        name: "유튜브",
        urlSlug: "/youtube",
        orderNumber: 6,
      },
    ],
    id: 4,
    icon: Blocks,
    name: "콘텐츠 관리",
    urlSlug: "/contents",
    orderNumber: 4,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 5,
        children: [],
        id: 28,
        name: "페이지별 상담",
        urlSlug: "/counseling/counseling-page",
        orderNumber: 1,
      },
      {
        parentId: 5,
        children: [],
        id: 29,
        name: "1:1 상담",
        urlSlug: "/counseling/counseling-person",
        orderNumber: 2,
      },
      {
        parentId: 5,
        children: [],
        id: 30,
        name: "단체소송",
        urlSlug: "/counseling/groupLawsuit",
        orderNumber: 3,
      },
      {
        parentId: 5,
        children: [],
        id: 31,
        name: "취재 문의",
        urlSlug: "/counseling/pressContact",
        orderNumber: 4,
      },
      {
        parentId: 5,
        children: [],
        id: 32,
        name: "기업/단체소송",
        urlSlug: "/counseling/corporateLawsuit",
        orderNumber: 5,
      },
    ],
    id: 5,
    icon: BellRing,
    name: "상담 관리",
    urlSlug: "/consulting",
    orderNumber: 5,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 6,
        children: [],
        id: 33,
        name: "공지사항",
        urlSlug: "/notice",
        orderNumber: 1,
      },
      {
        parentId: 6,
        children: [],
        id: 34,
        name: "인재 채용",
        urlSlug: "/recruitment",
        orderNumber: 2,
      },
    ],
    id: 6,
    icon: BellRing,
    name: "게시판 관리",
    urlSlug: "/boards",
    orderNumber: 6,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 7,
        children: [],
        id: 35,
        name: "회원 리스트",
        urlSlug: "/list",
        orderNumber: 1,
      },
      {
        parentId: 7,
        children: [],
        id: 36,
        name: "탈퇴 회원",
        urlSlug: "/deactivated",
        orderNumber: 2,
      },
      {
        parentId: 7,
        children: [],
        id: 37,
        name: "회원 접속 로그",
        urlSlug: "/logs",
        orderNumber: 3,
      },
    ],
    id: 7,
    icon: UserRoundCog,
    name: "회원 관리",
    urlSlug: "/users",
    orderNumber: 7,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 8,
        children: [],
        id: 38,
        name: "홈페이지 통계",
        urlSlug: "/website",
        orderNumber: 1,
      },
      {
        parentId: 8,
        children: [],
        id: 39,
        name: "플레이스 점유 현황",
        urlSlug: "/placeOwnership",
        orderNumber: 2,
      },
      {
        parentId: 8,
        children: [],
        id: 40,
        name: "VIEW/스마트톡톡",
        urlSlug: "/viewSmartTalk",
        orderNumber: 3,
      },
      {
        parentId: 8,
        children: [],
        id: 41,
        name: "웹사이트(SEO)",
        urlSlug: "/seo",
        orderNumber: 4,
      },
      {
        parentId: 8,
        children: [],
        id: 42,
        name: "파워링크",
        urlSlug: "/powerLink",
        orderNumber: 5,
      },
      {
        parentId: 8,
        children: [],
        id: 43,
        name: "스크립트 관리",
        urlSlug: "/scripts",
        orderNumber: 6,
      },
    ],
    id: 8,
    icon: ChartNoAxesCombined,
    name: "통계 및 광고",
    urlSlug: "/statistics",
    orderNumber: 8,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 9,
        children: [],
        id: 44,
        name: "유지보수 요청",
        urlSlug: "/requests",
        orderNumber: 1,
      },
    ],
    id: 9,
    icon: Construction,
    name: "유지보수",
    urlSlug: "/maintenance",
    orderNumber: 9,
  },
  {
    parentId: null,
    children: [
      {
        parentId: 10,
        children: [],
        id: 45,
        name: "관리자 계정",
        urlSlug: "/adminAccounts",
        orderNumber: 1,
      },
      {
        parentId: 10,
        children: [],
        id: 46,
        name: "관리자 접속 로그",
        urlSlug: "/adminLogs",
        orderNumber: 2,
      },
      {
        parentId: 10,
        children: [],
        id: 47,
        name: "검색어 관리",
        urlSlug: "/searchManage",
        orderNumber: 3,
      },
      {
        parentId: 10,
        children: [],
        id: 48,
        name: "SEO 관리",
        urlSlug: "/seoManage",
        orderNumber: 4,
      },
      {
        parentId: 10,
        children: [],
        id: 49,
        name: "SMS 발송",
        urlSlug: "/sms",
        orderNumber: 5,
      },
      {
        parentId: 10,
        children: [],
        id: 50,
        name: "메뉴 할당",
        urlSlug: "/admin/menu",
        orderNumber: 5,
      },
      {
        parentId: 10,
        children: [
          // {
          //   name: "대시보드",
          //   urlSlug: "/dashboard",
          // },
          // {
          //   parentId: 10,
          //   children: [],
          //   id: 51,
          //   name: "관리자 메뉴 권한 그룹 리스트",
          //   urlSlug: "/admin/menu/group",
          //   orderNumber: 5,
          // },
        ],
        id: 51,
        name: "메뉴 그룹",
        urlSlug: "/admin/menu/group",
        orderNumber: 5,
      },
      {
        parentId: 10,
        children: [],
        id: 52,
        name: "메뉴 맵핑",
        urlSlug: "/admin/menu/mapping",
        orderNumber: 5,
      },
    ],
    id: 10,
    icon: Fingerprint,
    name: "권한 관리",
    urlSlug: "/permissions",
    orderNumber: 10,
  },
];

export const menuData = {
  navMain: [
    {
      name: "테스트",
      urlSlug: "#",
      icon: SquareTerminal,
      children: [
        {
          name: "대시보드",
          urlSlug: "/dashboard",
        },
        {
          name: "사용자 관리",
          urlSlug: "/users",
        },
        {
          name: "설정",
          urlSlug: "/settings",
        },
        {
          name: "carlos",
          urlSlug: "/carlos",
        },
        {
          name: "공통코드",
          urlSlug: "/common-code",
        },
        {
          name: "메뉴",
          urlSlug: "/super-menu",
        },
      ],
    },
    ...adminMenuData,
  ],
};

const centerData = [
  { center: "YK Lawfirm", url: "https://www.yklawfirm.co.kr/" },
  { center: "형사센터", url: "https://yklawfirm.co.kr/crime/" },
  { center: "이혼센터", url: "https://www.ykehon.co.kr/divo1/" },
  { center: "노동센터", url: "https://www.yklabor.com/work/" },
  { center: "기업총괄센터", url: "https://www.ykip.co.kr/ip/" },
  {
    center: "법인회생·파산센터",
    url: "https://ykrecovery.co.kr/rev/index.html",
  },
  { center: "상속센터", url: "https://ykinherit.co.kr/inh/" },
  {
    center: "국방법무센터",
    url: "https://www.thekimslawyers.co.kr/dete2/index.html",
  },
  { center: "부동산건설센터", url: "https://www.ykproperty.co.kr/ppty/" },
  { center: "민사·행정센터", url: "https://www.ykall.co.kr/cv/" },
  { center: "의료센터", url: "https://www.yklaw.kr/hosp/" },
  { center: "중대재해센터", url: "https://www.yksapa.com/disa/index.html" },
  { center: "교통형사센터", url: "https://xn--yk-cm2ig61j.com/ins/" },
  {
    center: "성범죄센터",
    url: "https://xn--jk1bn6phxdlbx19c56ak97a.com/sexu/",
  },
  {
    center: "마약센터",
    url: "https://www.xn--24-f21ixho21doxjuoiik7a.com/drug/index.html",
  },
  { center: "선거법센터", url: "https://www.ykelection.com/elec/" },
  { center: "중국인법률지원", url: "https://www.ykforeigner.com/cn/" },
  { center: "해양법무센터", url: "https://www.ykmaritime.com/oc/index.html" },
  { center: "discovery", url: "https://www.ykdiscovery.co.kr/dscv/index.html" },
  { center: "학교폭력센터", url: "https://www.ykschool.co.kr/" },
];

export const getMenuMap = () => {
  return menuData.navMain.reduce<
    Record<string, { parentTitle: string; parentUrl: string; title: string }>
  >((acc, menu) => {
    menu.children.forEach((item) => {
      acc[item.urlSlug] = {
        parentTitle: menu.name,
        parentUrl: menu.urlSlug,
        title: item.name,
      };
    });
    return acc;
  }, {});
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [modalIsOpen, modalSetModalIsOpen] = useState(false);
  const [authMenus, setAuthMenus] = useState<AuthMenuResultType[]>([]);

  useEffect(() => {
    if (isAuthenticated()) {
      const userDatas = getUserData() || ({} as UserData);

      AuthMenuApi.findAccountMenus(userDatas.id).then((res) => {
        res.data.forEach((item) =>
          ArrayUtils.Sort.single(item?.children || [], "orderNumber", "asc")
        );
        setAuthMenus(
          ArrayUtils.Sort.single(res.data, "orderNumber", "asc") || []
        );
      });
    }
  }, []);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent className="p-0">
        <NavMain items={authMenus || []} />
      </SidebarContent>
      <SidebarFooter
        className={`${isCollapsed ? "justify-center items-center" : ""} relative`}>
        <Button
          title={isCollapsed ? "" : "YK 센터 더보기"}
          className={`
            bg-white-40 text-gray-200 my-[40px] py-[10px] flex items-center gap-[10px] justify-center rounded-[10px] hover:bg-gray-100 active:bg-gray-200
            ${isCollapsed ? "w-[44px]" : "mx-[20px] px-[20px]"}
          `}
          textStyles={"text-gray-800 text-label2-regular flex-none"}
          rightIcon={right}
          handleClick={() => modalSetModalIsOpen(!modalIsOpen)}
        />

        <FamilySiteModal
          isOpen={modalIsOpen}
          onClose={() => modalSetModalIsOpen(false)}
          title="YK SITE"
          data={centerData}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
