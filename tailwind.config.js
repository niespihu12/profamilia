/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // C4 · familias y escala tipográfica desde los tokens (src/ux-base/tokens.css)
      fontFamily: {
        sans: ['var(--font-texto)'],
        mono: ['var(--font-cifra)'],
        display: ['var(--font-texto)'],
      },
      fontSize: {
        heroe: ['var(--fs-heroe)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        titulo: ['var(--fs-titulo)', { lineHeight: '1.2' }],
        subtitulo: ['var(--fs-subtitulo)', { lineHeight: '1.3' }],
        texto: ['var(--fs-texto)', { lineHeight: '1.5' }],
        'etiqueta-fuerte': ['var(--fs-etiqueta-fuerte)', { lineHeight: '1.45' }],
        etiqueta: ['var(--fs-etiqueta)', { lineHeight: '1.4' }],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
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
        },
        success: { DEFAULT: "rgb(var(--c-success) / <alpha-value>)", light: "rgb(var(--c-success-light) / <alpha-value>)" },
        warning: { DEFAULT: "rgb(var(--c-warning) / <alpha-value>)", light: "rgb(var(--c-warning-light) / <alpha-value>)" },
        error: { DEFAULT: "rgb(var(--c-error) / <alpha-value>)", light: "rgb(var(--c-error-light) / <alpha-value>)" },
        info: { DEFAULT: "rgb(var(--c-info) / <alpha-value>)", light: "rgb(var(--c-info-light) / <alpha-value>)" },
        profamilia: {
          purple: { DEFAULT: "rgb(var(--c-purple) / <alpha-value>)", light: "rgb(var(--c-purple-light) / <alpha-value>)" },
          teal: { DEFAULT: "rgb(var(--c-teal) / <alpha-value>)", light: "rgb(var(--c-teal-light) / <alpha-value>)" },
          rose: { DEFAULT: "rgb(var(--c-rose) / <alpha-value>)", light: "rgb(var(--c-rose-light) / <alpha-value>)" },
          amber: { DEFAULT: "rgb(var(--c-amber) / <alpha-value>)", light: "rgb(var(--c-amber-light) / <alpha-value>)" },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0,0,0,0.03)",
        card: "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.05)",
        "card-hover":
          "0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)",
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "pulse-soft": "pulse-soft 2.2s linear infinite",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        "slide-in-up": "slide-in-up 0.3s ease-out",
        "scale-pulse": "scale-pulse 0.3s ease-out",
        "bar-fill": "bar-fill 0.8s ease-out",
        "flash-teal": "flash-teal 0.6s ease-out",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-up": {
          from: { transform: "translateY(12px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "scale-pulse": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
          "100%": { transform: "scale(1)" },
        },
        "bar-fill": {
          from: { width: "0%" },
        },
        "flash-teal": {
          "0%": { backgroundColor: "rgba(13,148,136,0.3)" },
          "100%": { backgroundColor: "transparent" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
