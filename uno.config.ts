import { defineConfig, presetUno, presetIcons } from 'unocss'

export default defineConfig({
  presets: [
    presetUno(),
    presetIcons(),
  ],
  theme: {
    colors: {
      dark: {
        bg: '#ffffff',
        surface: '#f5f5f5',
        border: '#e0e0e0',
        text: '#1a1a1a',
        textSecondary: '#666666',
      },
      green: {
        primary: '#2d5a2d',
        light: '#3d7a3d',
        dark: '#1e3d1e',
      },
    },
  },
})