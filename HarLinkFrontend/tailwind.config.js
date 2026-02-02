/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6', // 主題色，應用至按鈕、表頭等元件背景色
        secondary: '#dcfce7', // 次要色，應用至Tab 背景色
        tertiary: '#d1d5db', // 第三色，應用至按鈕禁用狀態背景色
        quaternary: '', // 第四色，
      },
    },
  },
  plugins: [],
};
