import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import { zhHans } from 'vuetify/locale'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { resolveThemeOptions } from '../lib/siteTheme.js'

const light = {
  dark: false,
  colors: {
    background: '#F5F6F7',
    surface: '#FFFFFF',
    'surface-bright': '#FFFFFF',
    'surface-light': '#FAFAFB',
    'surface-variant': '#E7E8EA',
    'on-surface': '#1C1B1F',
    'on-surface-variant': '#5A6068',
    'on-background': '#1C1B1F',
    primary: '#1976D2',
    'on-primary': '#FFFFFF',
    'primary-darken-1': '#1565C0',
    secondary: '#4A5563',
    'on-secondary': '#FFFFFF',
    error: '#B3261E',
    'on-error': '#FFFFFF',
    info: '#1976D2',
    success: '#2E7D32',
    warning: '#EF6C00'
  }
}

const dark = {
  dark: true,
  colors: {
    background: '#121212',
    surface: '#1E1E1E',
    'surface-bright': '#2A2A2A',
    'surface-light': '#232323',
    'surface-variant': '#2E3033',
    'on-surface': '#E3F2FD',
    'on-surface-variant': '#A7B2BE',
    'on-background': '#E3F2FD',
    primary: '#90CAF9',
    'on-primary': '#00325A',
    'primary-darken-1': '#64B5F6',
    secondary: '#B8C4D0',
    'on-secondary': '#2A3038',
    error: '#FFB4AB',
    'on-error': '#690005',
    info: '#90CAF9',
    success: '#81C784',
    warning: '#FFB74D'
  }
}

const siteTheme = resolveThemeOptions(window.location.search)
if (siteTheme.primary) {
  light.colors.primary = siteTheme.primary
  dark.colors.primary = siteTheme.darkPrimary
  dark.colors['primary-darken-1'] = siteTheme.primary
  dark.colors.onPrimary = '#00212F'
}

const vuetifyOptions = {
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { locale: 'zhHans', fallback: 'en', messages: { zhHans } },
  theme: {
    defaultTheme: siteTheme.dark ? 'esDark' : 'esLight',
    themes: { esLight: light, esDark: dark }
  },
  defaults: {
    global: { ripple: true },
    VBtn: { rounded: 'pill', size: 'large' },
    VTextField: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto', color: 'primary' },
    VCard: { rounded: 'lg', variant: 'flat', border: true },
    VDialog: { maxWidth: 640 },
    VSnackbar: { rounded: 'pill', timeout: 2600 },
    VSwitch: { color: 'primary', hideDetails: 'auto' },
    VSelect: { variant: 'outlined', density: 'comfortable', hideDetails: 'auto' }
  }
}

export function createVuetifyApp() {
  return createVuetify(vuetifyOptions)
}
