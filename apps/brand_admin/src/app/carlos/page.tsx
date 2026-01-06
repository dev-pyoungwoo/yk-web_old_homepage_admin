"use client";

import white_plus from "../../../public/icon/circle-plus-white.svg";
import primary_plus from "../../../public/icon/circle-plus-primary.svg";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import IconButton from "@/components/buttons/IconButton";
import arrowUp from "@/../public/icon/arrow-up.svg";
import arrowDown from "@/../public/icon/arrow-down.svg";
import circle_plus from "@/../public/icon/circle-plus-primary.svg";
import { useMessageStore } from "@/store/MessageStore";
import DynamicInputGroup from "@/components/inputs/DynamicInputGroup";
import ToggleSwitch from "@/components/buttons/ToggleSwitch";
import * as React from "react";
import { useState } from "react";
import MenuBar from "@/components/buttons/MenuBar";
import Calendar from "@/components/datepicker/Calendar";
import Input from "@/components/inputs/Input";
import MultiInputBox from "@/components/inputs/MultiInputBox";
import { Button } from "@/components/buttons";
import LoadingBar from "@/app/components/search/LoadingBar";
import TiptapEditor from "@/components/editor/TiptapEditor";

// menu data
const menuList = [
  {
    name: "Carlos1",
  },
  {
    name: "Carlos2",
  },
  {
    name: "Carlos3",
  },
  {
    name: "Carlos4",
  },
  {
    name: "Carlos5",
  },
];

// // 사용할 데이터
// const fruits: DataType[] = [
//   { id: "Apple", text: "apple" },
//   { id: "Banana", text: "banana" },
//   { id: "Cherry", text: "cherry" },
//   { id: "Durian", text: "durian" },
//   { id: "Elderberry", text: "elder" },
// ];

const Carlos = () => {
  const { actions } = useMessageStore();

  const handleClick = () => {
    // actions.snack("하이하이");
    actions.alert("message");
  };

  const [isOn, setIsOn] = useState(true);
  const [currentMenu, setCurrentMenu] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | undefined | null>();
  const [items, setItems] = useState<string[]>([]);
  // const [multi, setMulti] = React.useState<string[]>([]);

  const handleItemsChange = (newItems: string[]) => {
    setItems(newItems);
  };

  const handleClickMenu = (currentMenu: string) => {
    setCurrentMenu(currentMenu);
  };

  return (
    <>
      <div className={`h-[7.6rem] border-solid border-primary-600`}>
        <div className={`flex gap-[2rem] items-center`}>
          <h1 className={"font-bold text-xl text-gray-800 md:text-heading1"}>
            테스트페이지
          </h1>
        </div>
      </div>
      <TiptapEditor
        defaultValue="<p>초기값입니다</p>"
        onChange={(html) => {
          console.log("변경된 HTML:", html);
        }}
        height={400}
      />
      <div className="flex gap-[4rem]">
        <div className={"flex flex-col gap-[4rem]"} style={{ width: "60%" }}>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">PRIMARY BUTTON</span>
            <div className="flex gap-[2rem] items-center">
              <PrimaryButton
                title={"Button Text"}
                className={"text-white"}
                leftIcon={white_plus}
                onClick={handleClick}
                size={"lg"}
              />
              <PrimaryButton
                title={"Button Text"}
                className={"text-white"}
                leftIcon={white_plus}
                disabled={true}
                size={"lg"}
              />
            </div>
            <div className="flex gap-[2rem]">
              <PrimaryButton
                title={"Button Text"}
                className={"text-white"}
                leftIcon={white_plus}
                onClick={handleClick}
                size={"md"}
              />
              <PrimaryButton
                title={"Button Text"}
                className={"text-white"}
                leftIcon={white_plus}
                disabled={true}
                size={"md"}
              />
            </div>
            <div className="flex gap-[2rem]">
              <PrimaryButton
                title={"Button Text"}
                className={"text-white"}
                leftIcon={white_plus}
                onClick={handleClick}
                size={"sm"}
              />
              <PrimaryButton
                title={"Button Text"}
                leftIcon={white_plus}
                disabled={true}
                size={"sm"}
              />
            </div>
          </div>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">InfoButton</span>
            <div className="flex gap-[2rem] items-center">
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                onClick={handleClick}
                size={"lg"}
              />
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                disabled={true}
                size={"lg"}
              />
            </div>
            <div className="flex gap-[2rem]">
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                onClick={handleClick}
                size={"md"}
              />
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                disabled={true}
                size={"md"}
              />
            </div>
            <div className="flex gap-[2rem]">
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                onClick={handleClick}
                size={"sm"}
              />
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                disabled={true}
                size={"sm"}
              />
            </div>
            <div className="grid grid-cols-2 gap-[2rem] items-center pr-[20rem]">
              <InfoButton title={"primary"} variant={"primary"} size={"sm"} />
              <InfoButton title={"success"} variant={"success"} size={"sm"} />
              <InfoButton title={"danger"} variant={"danger"} size={"sm"} />
              <InfoButton title={"warning"} variant={"warning"} size={"sm"} />
              <InfoButton title={"default"} variant={"default"} size={"sm"} />
              <InfoButton title={"muted"} variant={"muted"} size={"sm"} />
              <InfoButton
                title={"inProgress"}
                variant={"inProgress"}
                size={"sm"}
              />
            </div>
          </div>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">Icon BUTTON</span>
            <div className="flex gap-[1rem] items-center">
              <IconButton
                icon={arrowUp}
                onClick={handleClick}
                className={"border-[1px] border-solid border-gray-300"}
              />
              <IconButton
                icon={arrowDown}
                onClick={handleClick}
                className={"border-[1px] border-solid border-gray-300"}
              />
              <IconButton
                icon={arrowUp}
                onClick={handleClick}
                disabled={true}
                className={"border-[1px] border-solid border-gray-300"}
              />
              <IconButton
                icon={arrowDown}
                onClick={handleClick}
                disabled={true}
                className={"border-[1px] border-solid border-gray-300"}
              />
              <IconButton
                icon={circle_plus}
                onClick={handleClick}
                className={"border-[1px] border-solid border-gray-300"}
              />
            </div>
          </div>
        </div>
        <div className={"flex flex-col gap-[4rem]"} style={{ width: "100%" }}>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">DYNAMIC INPUT BUTTON</span>
            <DynamicInputGroup
              data={[
                {
                  id: 1,
                  value: "기본값 1",
                  isVisible: false,
                },
              ]} // 초기 데이터
            >
              {(item) => (
                <Input
                  disabled={false}
                  name="exampleName"
                  defaultValue={item.value}
                  className="h-[4.8rem]"
                />
              )}
            </DynamicInputGroup>
            {/*<DynamicInputGroup*/}
            {/*  data={[]} // 초기 데이터*/}
            {/*>*/}
            {/*  {(item, onChange) => (*/}
            {/*    <Select*/}
            {/*      items={items}*/}
            {/*      value={item.value}*/}
            {/*      onChange={(e) => onChange(e.target.value)}*/}
            {/*      name={"centerType"}*/}
            {/*      className={`h-[4.8rem]`}*/}
            {/*    />*/}
            {/*  )}*/}
            {/*</DynamicInputGroup>*/}
          </div>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">SWITCH</span>
            <div className={`flex gap-[2rem]`}>
              <ToggleSwitch
                disabled={false}
                isSelected={isOn}
                onToggle={() => {
                  setIsOn(!isOn);
                }}
              />
              <ToggleSwitch
                disabled={true}
                isSelected={true}
                onToggle={() => setIsOn(!isOn)}
              />
              <ToggleSwitch
                disabled={true}
                isSelected={false}
                onToggle={() => setIsOn(!isOn)}
              />
            </div>
            <div className={`flex gap-3`}>
              <PrimaryButton
                title={"Button Text"}
                className={"text-white"}
                leftIcon={white_plus}
                onClick={handleClick}
                disabled={!isOn}
                size={"sm"}
              />
              <InfoButton
                title={"Button Text"}
                leftIcon={primary_plus}
                onClick={handleClick}
                disabled={!isOn}
                size={"sm"}
              />
            </div>
          </div>
          <div className="flex flex-col gap-[2rem]">
            <div className="flex gap-[20rem] items-center ">
              <span className="text-heading4">MENU BAR</span>
              <span className={`text-body2 text-green-500`}>
                {currentMenu ? currentMenu : ""}
              </span>
            </div>
            <MenuBar data={menuList} onClick={handleClickMenu} />
          </div>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">Date Picker</span>
            {/*<div className="flex gap-[2rem] items-center">*/}
            {/*  /!*<RangeDatePicker selectedPeriod={true} />*!/*/}
            {/*</div>*/}
            {/*<span className="text-heading4">Date Picker + Time</span>*/}
            {/*<div className="flex gap-[2rem] items-center">*/}
            {/*  /!*<RangeDatePicker isTimePickerEnabled={true} />*!/*/}
            {/*</div>*/}
            <Calendar
              isTimePickerEnabled={false}
              name={"calendar"}
              setDate={startDate as Date}
              onChange={(d) => {
                setStartDate(d);
                console.log(d);
              }}
            />
          </div>
          <div className="flex flex-col gap-[2rem]">
            <span className="text-heading4">Multi input</span>
            <div className="flex gap-[2rem] items-center">
              <MultiInputBox items={items} onItemsChange={handleItemsChange} />
              <Button
                title={"뭐 있나 볼까"}
                handleClick={() => console.log(items)}
              />
            </div>
            <LoadingBar
              isLoading={true}
              variant={"wave"}
              size={"lg"}
              color={"success"}
              position={"relative"}
              text={"아기 상어 뚜룹뚜루룹"}
            />
            <LoadingBar
              isLoading={false}
              variant={"dots"}
              size={"lg"}
              text={"아기 상어 뚜룹뚜루룹"}
              position={"relative"}
            />
            <LoadingBar
              isLoading={true}
              variant={"pulse"}
              color={"danger"}
              size={"lg"}
              text={"아기 상어 뚜룹뚜루룹"}
              position={"relative"}
            />
          </div>

          <>
            {/* 다중 선택 */}
            {/*<div className="space-y-2">*/}
            {/*  <label className="font-medium">다중 선택</label>*/}
            {/*  <SearchMultiSelect*/}
            {/*    items={fruits}*/}
            {/*    placeholder="과일 여러 개 선택"*/}
            {/*    value={multi}*/}
            {/*    onChange={setMulti}*/}
            {/*  />*/}
            {/*  <p className="text-sm text-gray-700">*/}
            {/*    선택: {multi.length ? multi.join(", ") : "없음"}*/}
            {/*  </p>*/}
            {/*</div>*/}
          </>
        </div>
      </div>
    </>
  );
};

export default Carlos;
