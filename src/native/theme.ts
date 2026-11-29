// Färger och mått för appen. Färgerna kommer från src/game/theme.ts (samma som webben).
import { useColorScheme } from 'react-native';
import { DARK, LIGHT, type Palette } from '../game/theme';

export type { Palette };

/** Ljus eller mörk palett efter telefonens inställning. */
export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? DARK : LIGHT;
}

/** Ljusa paletten, för ställen som inte kan använda en hook. */
export const colors = LIGHT;

export const radius = { sm: 10, md: 16, lg: 24 };
export const space = (n: number) => n * 4;
