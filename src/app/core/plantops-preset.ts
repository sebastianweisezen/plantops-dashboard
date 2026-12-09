import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// Aura with a teal primary scale. Shade 500 is the button background (white text on it: 5.21:1, WCAG AA).
export const PlantOpsPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#effaf8',
      100: '#d3f3ee',
      200: '#a9e6dd',
      300: '#74d3c7',
      400: '#3fb8aa',
      500: '#0d7a6f',
      600: '#0b6e64',
      700: '#095b53',
      800: '#07463f',
      900: '#053530',
      950: '#032320',
    },
  },
});
