import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FAF8F4',
        ink: '#111111',
        crimson: '#E63946',
        amber: '#F4A261',
        jade: '#1D8A56',
      },
      boxShadow: {
        panel: '4px 4px 0px 0px #111111',
        'panel-sm': '2px 2px 0px 0px #111111',
      },
    },
  },
  plugins: [],
};

export default config;
