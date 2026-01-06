const MinusIcon = ({ width = 24, height = 24, color = "#6D757E" }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 25"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <g clipPath="url(#clip0_831_1617)">
        <path
          d="M5 12.5732H19"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_831_1617">
          <rect
            width="24"
            height="24"
            fill="white"
            transform="translate(0 0.573242)"
          />
        </clipPath>
      </defs>
    </svg>
  );
};

export default MinusIcon;
