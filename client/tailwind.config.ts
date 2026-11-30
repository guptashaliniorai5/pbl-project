import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      white: '#ffffff',
      black: '#000000',
      'nb-yellow': '#ffe17c',
      'nb-charcoal': '#171e19',
      'nb-sage': '#b7c6c2',
      'nb-muted': '#f4f4f5',
      'nb-dark': '#272727',
      'nb-star': '#ffbc2e',
    },
    extend: {
      fontFamily: {
        heading: ['"Cabinet Grotesk"', 'sans-serif'],
        body: ['"Satoshi"', 'sans-serif'],
      },
      boxShadow: {
        'nb-sm': '4px 4px 0px 0px #000000',
        'nb-md': '8px 8px 0px 0px #000000',
        'nb-lg': '12px 12px 0px 0px #000000',
      },
      borderRadius: {
        xl: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
