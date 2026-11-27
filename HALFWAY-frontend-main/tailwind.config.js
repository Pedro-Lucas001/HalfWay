/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F5F0E6',
        sand: '#EBE3D3',
        ivory: '#FAF8F4',
        hover: '#EFE8D8',
        navy: { DEFAULT: '#13293D', hover: '#0B1A28' },
        slate: { DEFAULT: '#274766' },
        taupe: '#DCD2BE',
        strongborder: '#B8AC96',
        tprimary: '#13293D',
        tsecondary: '#475569',
        tmuted: '#737E8C',
        stgreen: { text: '#1E5631', bg: '#E4F0E8', border: '#B7D7C2' },
        stamber: { text: '#9A5518', bg: '#FCEFE3', border: '#EBC9A8' },
        stblue: { text: '#1B4978', bg: '#E5EFFA', border: '#B6CFEB' },
        stred: { text: '#8B2626', bg: '#F9E6E6', border: '#E5BABA' },
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'Fraunces', 'system-ui', 'sans-serif'],
        body: ['Inter', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': '0.625rem',
      },
      animation: {
        'fade-slide-up': 'fadeSlideUp 180ms ease-out both',
        'fade-in': 'fadeIn 180ms ease-out both',
        'slide-right': 'slideInRight 300ms cubic-bezier(0.16,1,0.3,1) both',
        'slide-up': 'slideInUp 220ms cubic-bezier(0.16,1,0.3,1) both',
        'toast-progress': 'toastProgress 4s linear forwards',
      },
    },
  },
  plugins: [],
};
