import { Meta, StoryObj } from "@storybook/react";
import AdminGrid from "@/components/grid/AdminGrid";

const meta: Meta<typeof AdminGrid> = {
  component: AdminGrid,
};

export default meta;

type Story = StoryObj<typeof AdminGrid>;

interface RowData {
  title: string;
  content: string;
  link: string;
}

const generateData = (): RowData[] => {
  return Array.from({ length: 101 }).map((_, i) => ({
    title: `test ${i + 1}`,
    content: `content ${i + 1}`,
    link: `/link${i + 1}`,
  }));
};

const generateServerData = (pageNumber: number, limit: number): RowData[] => {
  return Array.from({ length: limit }).map((_, i) => ({
    title: `test ${pageNumber + "" + (i + 1)}`,
    content: `content ${pageNumber + "" + (i + 1)}`,
    link: `/link${pageNumber + "" + (i + 1)}`,
  }));
};

export const Client: Story = {
  args: {
    rowData: generateData(),
    columnDefs: [
      { colId: "1", field: "title" },
      { colId: "2", field: "content" },
      { colId: "3", field: "link" },
    ],
    onRowClick: (data) => alert(JSON.stringify(data, null, 2)),
  },
};

export const Server: Story = {
  args: {
    rowData: generateServerData(1, 5),
    columnDefs: [
      { colId: "1", field: "title" },
      { colId: "2", field: "content" },
      { colId: "3", field: "link" },
    ],
    pagination: {
      total: 101,
    },
    onPageChange: (pageNumber: number, limit: number) =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve(generateServerData(pageNumber, limit));
        }, 1000);
      }),
  },
};
