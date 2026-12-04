// The cards the weekly summary picks its tip from. All Learn cards live in learn.ts.
import { LEARN, type LearnCard } from './learn';

export const LEARN_CARDS: Record<string, LearnCard> = Object.fromEntries(LEARN.map((c) => [c.id, c]));
