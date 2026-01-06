import PrimaryButton from "@/components/buttons/PrimaryButton";
import { Meta, StoryObj } from "@storybook/react";

const meta: Meta<typeof PrimaryButton> = {
  component: PrimaryButton,
};

export default meta;

type Story = StoryObj<typeof PrimaryButton>;

export const Large: Story = {
  args: {
    title: "Large Button",
    size: "lg",
    onClick: () => alert("Large Clicked"),
  },
};

export const Medium: Story = {
  args: {
    title: "Medium Button",
    size: "md",
    onClick: () => alert("Medium Clicked"),
  },
};

export const Small: Story = {
  args: {
    title: "Small Button",
    size: "sm",
    onClick: () => alert("Small Clicked"),
  },
};
