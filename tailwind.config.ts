import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#FFFFFF",
          soft: "#F8FAFC",
          card: "#FFFFFF",
          subtle: "#F1F5F9"
        },
        ink: {
          DEFAULT: "#0F172A",
          soft: "#475569",
          mute: "#94A3B8"
        },
        line: {
          DEFAULT: "#E5E7EB",
          soft: "#EEF0F3"
        },
        brand: {
          DEFAULT: "#3B82F6",
          hover: "#2563EB",
          soft: "#EFF6FF",
          ink: "#1D4ED8"
        },
        success: {
          DEFAULT: "#22C55E",
          hover: "#16A34A",
          soft: "#DCFCE7"
        },
        danger: {
          DEFAULT: "#EF4444",
          hover: "#DC2626",
          soft: "#FEE2E2"
        },
        ig: {
          from: "#FEDA75",
          via: "#D62976",
          to: "#4F5BD5"
        }
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
        pill: "9999px"
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.04)",
        cardHover: "0 4px 12px rgba(15,23,42,0.06)",
        pop: "0 10px 30px rgba(15,23,42,0.10)"
      },
      fontFamily: {
        sans: [
          "Pretendard Variable",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif"
        ]
      },
      fontSize: {
        eyebrow: ["11px", { lineHeight: "1.4", letterSpacing: "0.08em" }]
      }
    }
  },
  plugins: []
};
export default config;
