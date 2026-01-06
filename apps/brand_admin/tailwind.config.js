/** @type {import('tailwindcss').Config} */

const error = {
  50: "#ffe9e7",
  100: "#ffc7c1",
  200: "#ff9e97",
  300: "#ff7169",
  400: "#ff3f3b",
  DEFAULT: "#ff0e0e", // Main
  600: "#cc0b10",
  700: "#99080b",
  800: "#660506",
  900: "#330202",
};

const font_100_500 = {
  lineHeight: "100%",
  letterSpacing: "-0.02em",
  fontWeight: "500",
};
const font_100_700 = {
  lineHeight: "100%",
  letterSpacing: "-0.02em",
  fontWeight: "700",
};

const font_140_800 = {
  lineHeight: "140%",
  letterSpacing: "-0.02em",
  fontWeight: "800",
};
const font_140_700 = {
  lineHeight: "140%",
  letterSpacing: "-0.02em",
  fontWeight: "700",
};
const font_140_600 = {
  lineHeight: "140%",
  letterSpacing: "-0.02em",
  fontWeight: "600",
};
const font_140_400 = {
  lineHeight: "140%",
  letterSpacing: "-0.02em",
  fontWeight: "400",
};

const font_100_400 = { ...font_140_400, lineHeight: "100%" };
const font_160_400 = { ...font_140_400, lineHeight: "160%" };
const font_160_500 = { ...font_100_500, lineHeight: "160%" };

module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      keyframes: {
        waveAnimation: {
          "0%, 100%": { transform: "scaleY(0.3)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {},
      /** YK ADMIN SCREEN SIZE */
      screens: {
        xs: "360px", // Extra Small (스마트폰)
        sm: "481px", // Small (세로형 태블릿 & 스마트폰 가로)
        md: "769px", // Medium (노트북 & 큰 태블릿)
        lg: "1280px", // Large (PC FullPage 1280+)
      },
      /** YK 폰트 사이즈 */
      fontSize: {
        heading1: ["4rem", font_140_800],
        "heading1-semi": ["4rem", font_140_600],
        "heading1-regular": ["4rem", font_140_400],
        heading2: ["3.5rem", font_140_600],
        "heading2-regular": ["3.5rem", font_140_400],
        heading3: ["3rem", font_140_600],
        "heading3-regular": ["3rem", font_140_400],
        heading4: ["2.8rem", font_140_600],
        "heading4-regular": ["2.8rem", font_140_400],
        heading5: ["2.4rem", font_140_600],
        "heading5-regular": ["2.4rem", font_140_400],
        body1: ["2.2rem", font_140_700],
        "body1-semi": ["2.2rem", font_140_600],
        "body1-regular": ["2.2rem", font_140_400],
        body2: ["2rem", font_140_700],
        "body2-semi": ["2rem", font_140_600],
        "body2-regular": ["2rem", font_140_400],
        body3: ["1.8rem", font_140_700],
        "body3-semi": ["1.8rem", font_140_600],
        "body3-regular": ["1.8rem", font_140_400],
        body4: ["1.6rem", font_140_700],
        "body4-semi": ["1.6rem", font_140_600],
        "body4-regular": ["1.6rem", font_140_400],
        body5: ["1.4rem", font_140_700],
        "body5-semi": ["1.4rem", font_140_600],
        "body5-regular": ["1.4rem", font_140_400],
        body6: ["1.2rem", font_140_700],
        "body6-semi": ["1.2rem", font_140_600],
        "body6-regular": ["1.2rem", font_140_400],
        "label1-medium": ["1.8rem", font_100_500],
        "label1-regular": ["1.8rem", font_100_400],
        "label2-medium": ["1.6rem", font_100_500],
        "label2-regular": ["1.6rem", font_100_400],
        "label3-medium": ["1.4rem", font_100_500],
        "label3-regular": ["1.4rem", font_100_400],
        "label4-medium": ["1.2rem", font_100_500],
        "label4-regular": ["1.2rem", font_100_400],
        "caption1-medium": ["1.4rem", font_160_500],
        "caption1-regular": ["1.4rem", font_160_400],
        "caption2-medium": ["1.3rem", font_160_500],
        "caption2-regular": ["1.3rem", font_160_400],
        "caption3-medium": ["1.2rem", font_160_500],
        "caption3-regular": ["1.2rem", font_160_400],
        btntextL: ["2rem", font_100_700],
        btntextM: ["1.6rem", font_100_700],
        btntextS: ["1.4rem", font_100_700],
      },
      /** YK 폰트 사이즈 */
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        /** YK 브랜드 사이트 컬러 */
        black: "#1D1D1D",
        white: {
          DEFAULT: "#FFF",
          20: "rgba(255,255,255,0.2)",
          40: "rgba(255,255,255,0.4)",
          60: "rgba(255,255,255,0.6)",
          80: "rgba(255,255,255,0.8)",
          90: "rgba(255,255,255,0.9)",
        },
        gray: {
          0: "#FCFDFE",
          50: "#F2F4F6",
          100: "#E9E9ED",
          200: "#DEE2E6",
          300: "#A6A8AB",
          400: "#868E96",
          500: "#6D757E",
          600: "#51575C",
          700: "#3B4044",
          800: "#31363A",
          900: "#212529",
        },
        Gray_f4: "#EDEDED",
        danger: "#FF5847",
        danger_dark: "#DA1E28",
        danger_disabled: "#FFBCB6",
        dimmed: "rgba(0, 0, 0, 0.4)",
        /** YK 브랜드 사이트 컬러 */
        primary: {
          50: "#e8f2ff",
          DEFAULT: "#102169", // Main
          800: "#072d66",
          900: "#041933",
          /** YK 브랜드 사이트 컬러 */
          100: "#D3DAE5",
          300: "#ACB6C7",
          400: "#378EFF",
          500: "#2934CF",
          600: "#102169",
          700: "#081449",
          /** YK 브랜드 사이트 컬러 */
        },
        secondary: {
          50: "#fff6e9",
          100: "#ffeacce",
          200: "#ffd6a6",
          300: "#ffc17d",
          400: "#ffaa52",
          DEFAULT: "#ff941e", // Main
          600: "#cc7517",
          700: "#995510",
          800: "#66360a",
          900: "#331b05",
        },
        success: {
          50: "#e9fce4",
          100: "#c5f4bc",
          200: "#9bec94",
          300: "#6fe36c",
          400: "#45da43",
          DEFAULT: "#25A249", // YK COLOR
          600: "#13a015",
          700: "#0c6b0e",
          800: "#064707",
          900: "#032307",
        },
        warning: {
          50: "#fff8e0",
          100: "#ffefb1",
          200: "#ffe47e",
          300: "#ffd947",
          400: "#ffcd14",
          DEFAULT: "#F1C21B", // YK COLOR
          600: "#cca000",
          700: "#997800",
          800: "#665000",
          900: "#332800",
        },
        disabled: {
          DEFAULT: "#F2F4F6",
        },
        error: error,
        required: error,
        info: {
          50: "#e4f4fd",
          100: "#b8e5fb",
          200: "#86d4f6",
          300: "#54bff1",
          400: "#24a9f0",
          DEFAULT: "#0098ea", // Main
          600: "#007bcc",
          700: "#005e99",
          800: "#003f66",
          900: "#002033",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        layout: "hsl(var(--layout))",
        border: "hsl(var(--border))",
        input: {
          error: error,
          DEFAULT: "hsl(var(--input))",
        },
        ring: "hsl(var(--ring))",
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
          active: "hsl(var(--sidebar-active))",
        },
        dashboard: {
          DEFAULT: "hsl(var(--dashboard-background))",
          foreground: "hsl(var(--dashboard-foreground))",
        },
      },
    },
  },

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  plugins: [require("tailwindcss-animate")],
};
