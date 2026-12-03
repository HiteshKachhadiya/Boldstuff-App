// Colour pairs for pills, tiles and notes (mockup: .pill.good, .tile.warn, .pill.prem ...).
import type { Theme } from '../theme/unistyles';

export type Tone = 'accent' | 'good' | 'warn' | 'bad' | 'points' | 'prem' | 'neutral';

export function toneColors(theme: Theme, tone: Tone): { bg: string; fg: string } {
  const c = theme.colors;
  switch (tone) {
    case 'accent':
      return { bg: c.accentSoft, fg: c.accent };
    case 'good':
      return { bg: c.goodSoft, fg: c.good };
    case 'warn':
      return { bg: c.warnSoft, fg: c.warn };
    case 'bad':
      return { bg: c.badSoft, fg: c.bad };
    case 'points':
      return { bg: c.pointsSoft, fg: c.pointsInk };
    case 'prem':
      return { bg: '#FFE9A6', fg: c.premInk }; // drawn as a gold gradient by Pill and Tile
    case 'neutral':
      return { bg: c.surface2, fg: c.ink2 };
  }
}
