import { Meta, StoryObj } from "@storybook/react";
import { MultiSelect } from "@/components/inputs";

const meta: Meta<typeof MultiSelect> = {
  component: MultiSelect,
  decorators: [
    (Story) => (
      <div
        className={`absolute top-1/2 left-1/2 w-[90%] translate-x-[-50%] translate-y-[-50%]`}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof MultiSelect>;

const items = [
  { id: 1, text: "test1", checked: true },
  { id: 2, text: "test2", checked: false },
  { id: 3, text: "test3", checked: false },
  { id: 4, text: "test4", checked: false },
  { id: 5, text: "test5", checked: false },
  { id: 6, text: "test6", checked: false },
];

const itemsTop = [
  { id: 1, text: "test1", checked: true },
  { id: 2, text: "test2", checked: false },
  { id: 3, text: "test3", checked: false },
  { id: 4, text: "test4", checked: false },
  { id: 5, text: "test5", checked: false },
  { id: 6, text: "test6", checked: false },
];

export const Default: Story = {
  args: {
    items: items,
    onChange: (c) =>
      Default.args?.items?.forEach(
        (item, index) => (item.checked = c[index].checked || false)
      ),
  },
};

export const Disabled: Story = {
  args: {
    items: items,
    disabled: true,
  },
};

export const TopOpen: Story = {
  args: {
    items: itemsTop,
    mode: "top",
    onChange: (c) =>
      itemsTop.forEach(
        (item, index) => (item.checked = c[index].checked || false)
      ),
  },
};
