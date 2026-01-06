type SvgProps = {
  className?: string;
  color?: string;
};

const ArrowUpIcon = ({ className, color = "#6D757E" }: SvgProps) => {
  return (
    <svg
      className={className}
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1 6.5L6 1.5L11 6.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ArrowUpIcon;
