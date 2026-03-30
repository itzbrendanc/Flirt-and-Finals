import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: "#0b1021",
        panel: "#121933",
        accent: "#ff4fbf",
        electric: "#57d7ff",
        glow: "#f857a6",
        success: "#39f1a1",
        warning: "#ffd166"
      },
      fontFamily: {
        sans: ["'Avenir Next'", "'Segoe UI'", "sans-serif"],
        display: ["'Trebuchet MS'", "'Avenir Next'", "sans-serif"]
      },
      boxShadow: {
        neon: "0 0 0 1px rgba(255, 79, 191, 0.2), 0 18px 45px rgba(18, 25, 51, 0.55), 0 0 30px rgba(87, 215, 255, 0.2)"
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(circle at top, rgba(255,79,191,0.35), transparent 32%), radial-gradient(circle at 80% 20%, rgba(87,215,255,0.28), transparent 20%), linear-gradient(180deg, #080b16 0%, #0e1630 100%)"
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        pulseGlow: "pulseGlow 3s ease-in-out infinite",
        drift: "drift 18s linear infinite"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" }
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(255,79,191,0.1)" },
          "50%": { boxShadow: "0 0 24px rgba(255,79,191,0.35)" }
        },
        drift: {
          "0%": { transform: "translate3d(0, 0, 0) rotate(0deg)" },
          "100%": { transform: "translate3d(20px, -40px, 0) rotate(8deg)" }
        }
      }
    }
  },
  plugins: [require("@tailwindcss/forms")]
};

export default config;
