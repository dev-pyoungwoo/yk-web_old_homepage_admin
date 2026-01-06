import clsx from "clsx";

type DataContainerProps = {
  title?: string;
  children: React.ReactNode;
  className?: string;
};

const DataContainer = ({ title, children, className }: DataContainerProps) => {
  return (
    <div
      className={clsx(
        "rounded-xl bg-gray-50 w-full px-[3rem] py-[4rem] gap-[1rem] flex flex-col",
        className
      )}>
      {title && (
        <div className="text-heading5 text-gray-800 pb-[2rem]">{title}</div>
      )}
      {children}
    </div>
  );
};

export default DataContainer;
