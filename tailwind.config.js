/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#60A5FA', // blue-400
          DEFAULT: '#3B82F6', // blue-500
          dark: '#2563EB', // blue-600
        },
        secondary: '#10B981', // emerald-500
        accent: '#F59E0B', // amber-500
        neutral: {
          light: '#F3F4F6', // gray-100
          DEFAULT: '#D1D5DB', // gray-300
          dark: '#4B5563', // gray-600
        },
      },
    },
  },
  plugins: [],
}